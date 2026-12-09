import DashboardApp from "@/components/home/DashboardApp";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export const instant = false;

export default async function WorkspacePage() {
  const user = await getSession();
  if (!user) redirect("/login");
  return <DashboardApp user={user} isAuthenticated />;
}
