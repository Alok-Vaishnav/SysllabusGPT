import { AuthError, createUser, EMAIL_PATTERN, hashPassword, setSession } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { name?: unknown; email?: unknown; password?: unknown };
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (name.length < 2 || name.length > 80) {
      return Response.json({ error: "Name must be between 2 and 80 characters." }, { status: 400 });
    }
    if (!EMAIL_PATTERN.test(email) || email.length > 254) {
      return Response.json({ error: "Enter a valid email address." }, { status: 400 });
    }
    if (password.length < 10 || password.length > 128 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      return Response.json({ error: "Use 10–128 characters with at least one letter and one number." }, { status: 400 });
    }
    const user = await createUser(name, email, await hashPassword(password));
    await setSession(user);
    return Response.json({ user }, { status: 201 });
  } catch (error) {
    if (error instanceof AuthError) return Response.json({ error: error.message }, { status: error.status });
    if (error instanceof SyntaxError) return Response.json({ error: "Invalid request body." }, { status: 400 });
    console.error("Registration failed", error);
    return Response.json({ error: "Could not create your account." }, { status: 500 });
  }
}
