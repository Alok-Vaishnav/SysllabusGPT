import {
  AuthError,
  clearFailedLogins,
  EMAIL_PATTERN,
  findUserByEmail,
  loginIsLocked,
  recordFailedLogin,
  setSession,
  verifyPassword,
} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: unknown; password?: unknown };
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (!EMAIL_PATTERN.test(email) || email.length > 254 || !password || password.length > 128) {
      return Response.json({ error: "Enter a valid email and password." }, { status: 400 });
    }
    const waitMs = await loginIsLocked(email);
    if (waitMs > 0) {
      return Response.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });
    }
    const user = await findUserByEmail(email);
    if (!user || !(await verifyPassword(password, user.password_hash))) {
      await recordFailedLogin(email);
      return Response.json({ error: "Email or password is incorrect." }, { status: 401 });
    }
    await clearFailedLogins(email);
    const safeUser = { id: user._id, name: user.name, email: user.email };
    await setSession(safeUser);
    return Response.json({ user: safeUser });
  } catch (error) {
    if (error instanceof AuthError) return Response.json({ error: error.message }, { status: error.status });
    if (error instanceof SyntaxError) return Response.json({ error: "Invalid request body." }, { status: 400 });
    console.error("Login failed", error);
    return Response.json({ error: "Could not sign in right now." }, { status: 500 });
  }
}
