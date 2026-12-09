import "server-only";

import { createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { MongoClient, type Collection, type Db } from "mongodb";

const scryptAsync = promisify(scrypt);
const SESSION_COOKIE = "syllabusgpt_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;
const PASSWORD_BYTES = 64;
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000;

export type AuthUser = { id: string; name: string; email: string };
type StoredUser = { _id: string; name: string; email: string; password_hash: string };
type LoginAttempt = { email: string; attempts: number; lockedUntil: number };
type AuthCollections = { users: Collection<StoredUser>; loginAttempts: Collection<LoginAttempt> };

type MongoGlobal = typeof globalThis & {
  syllabusMongoClient?: MongoClient;
  syllabusMongoPromise?: Promise<MongoClient>;
  syllabusDatabasePromise?: Promise<Db>;
};
const mongoGlobal = globalThis as MongoGlobal;

export class AuthError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
  }
}

export function mongoNotConnectedMessage() {
  if (!process.env.MONGODB_URI?.trim()) {
    return "MongoDB is not connected. Add your connection URL to MONGODB_URI in client/.env.local, then restart the dev server.";
  }
  return "MongoDB is not connected. Check the connection URL, database network access, and credentials.";
}

async function getDatabase(): Promise<Db> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) throw new AuthError(mongoNotConnectedMessage(), 503);

  try {
    let databasePromise = mongoGlobal.syllabusDatabasePromise;
    if (databasePromise) return await databasePromise;

    databasePromise = (async () => {
    let clientPromise = mongoGlobal.syllabusMongoPromise;
    if (!clientPromise) {
      const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
      mongoGlobal.syllabusMongoClient = client;
      clientPromise = client.connect();
      mongoGlobal.syllabusMongoPromise = clientPromise;
    }

    const client = await clientPromise;
    const dbName = process.env.MONGODB_DB?.trim() || decodeURIComponent(new URL(uri).pathname.slice(1)) || "syllabusgpt";
    const db = client.db(dbName);
    await db.command({ ping: 1 });
    await Promise.all([
      db.collection<StoredUser>("users").createIndex({ email: 1 }, { unique: true }),
      db.collection<LoginAttempt>("login_attempts").createIndex({ email: 1 }, { unique: true }),
    ]);
    return db;
    })();
    mongoGlobal.syllabusDatabasePromise = databasePromise;
    return await databasePromise;
  } catch (error) {
    mongoGlobal.syllabusMongoClient?.close().catch(() => undefined);
    mongoGlobal.syllabusMongoClient = undefined;
    mongoGlobal.syllabusMongoPromise = undefined;
    mongoGlobal.syllabusDatabasePromise = undefined;
    if (error instanceof AuthError) throw error;
    throw new AuthError(mongoNotConnectedMessage(), 503);
  }
}

async function getCollections(): Promise<AuthCollections> {
  const db = await getDatabase();
  return {
    users: db.collection<StoredUser>("users"),
    loginAttempts: db.collection<LoginAttempt>("login_attempts"),
  };
}

export async function getMongoConnectionStatus() {
  try {
    const db = await getDatabase();
    await db.command({ ping: 1 });
    return { connected: true, message: "MongoDB connected." };
  } catch (error) {
    mongoGlobal.syllabusMongoClient?.close().catch(() => undefined);
    mongoGlobal.syllabusMongoClient = undefined;
    mongoGlobal.syllabusMongoPromise = undefined;
    mongoGlobal.syllabusDatabasePromise = undefined;
    return {
      connected: false,
      message: error instanceof Error ? error.message : mongoNotConnectedMessage(),
    };
  }
}

function passwordParts(encoded: string) {
  const [salt, hash] = encoded.split(":");
  return salt && hash ? { salt, hash } : null;
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const key = (await scryptAsync(password, salt, PASSWORD_BYTES)) as Buffer;
  return `${salt}:${key.toString("hex")}`;
}

export async function verifyPassword(password: string, encoded: string) {
  const parts = passwordParts(encoded);
  if (!parts) return false;
  const expected = Buffer.from(parts.hash, "hex");
  const actual = (await scryptAsync(password, parts.salt, expected.length)) as Buffer;
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export async function createUser(name: string, email: string, passwordHash: string): Promise<AuthUser> {
  const { users } = await getCollections();
  const user = { _id: randomBytes(16).toString("hex"), name, email, password_hash: passwordHash };
  try {
    await users.insertOne(user);
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      throw new AuthError("An account with that email already exists.", 409);
    }
    throw error;
  }
  return { id: user._id, name, email };
}

export async function findUserByEmail(email: string): Promise<StoredUser | null> {
  const { users } = await getCollections();
  return users.findOne({ email });
}

export async function loginIsLocked(email: string) {
  const { loginAttempts } = await getCollections();
  const row = await loginAttempts.findOne({ email });
  return Math.max(0, (row?.lockedUntil ?? 0) - Date.now());
}

export async function recordFailedLogin(email: string) {
  const { loginAttempts } = await getCollections();
  await loginAttempts.updateOne({ email }, { $inc: { attempts: 1 }, $setOnInsert: { lockedUntil: 0 } }, { upsert: true });
  const row = await loginAttempts.findOne({ email });
  if (row && row.attempts >= MAX_LOGIN_ATTEMPTS) {
    await loginAttempts.updateOne({ email }, { $set: { attempts: 0, lockedUntil: Date.now() + LOCKOUT_MS } });
  }
}

export async function clearFailedLogins(email: string) {
  const { loginAttempts } = await getCollections();
  await loginAttempts.deleteOne({ email });
}

function signSession(payload: string) {
  const secret = process.env.AUTH_SECRET;
  if (process.env.NODE_ENV === "production" && !secret) {
    throw new Error("AUTH_SECRET must be configured in production.");
  }
  return createHmac("sha256", secret ?? "local-development-secret-change-before-deploy")
    .update(payload)
    .digest("base64url");
}

export async function setSession(user: AuthUser) {
  const payload = Buffer.from(
    JSON.stringify({ sub: user.id, name: user.name, email: user.email, exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS }),
  ).toString("base64url");
  const token = `${payload}.${signSession(payload)}`;
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function getSession(): Promise<AuthUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = Buffer.from(signSession(payload));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return null;
  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as AuthUser & {
      sub: string;
      exp: number;
    };
    if (session.exp <= Date.now() / 1000 || !session.sub) return null;
    return { id: session.sub, name: session.name, email: session.email };
  } catch {
    return null;
  }
}

export async function clearSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
