import { redirect } from "next/navigation";
import { isOperator, localDemoEnabled } from "@/lib/auth";
import Login from "@/components/login";

export const dynamic = "force-dynamic";

export default async function Page() {
  if (!localDemoEnabled()) return <main>Local operator access is disabled.</main>;
  if (await isOperator()) redirect("/dashboard");
  return <Login />;
}
