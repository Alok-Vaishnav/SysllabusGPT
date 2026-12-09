import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import LoginForm from "@/components/auth/LoginForm";

export const instant = false;

export default async function LoginPage({
  searchParams,
}: PageProps<"/login">) {
  if (await getSession()) redirect("/workspace");
  const params = await searchParams;
  return <LoginForm initialMode={params.mode === "register" ? "register" : "login"} />;
}
