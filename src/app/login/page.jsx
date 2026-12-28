import { redirect } from "next/navigation";
import { isGoogleAuthEnabled } from "@/lib/auth";
import { getCurrentUser } from "@/lib/session";
import { LoginForm } from "@/components/LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) {
    redirect("/my-projects");
  }

  return <LoginForm googleEnabled={isGoogleAuthEnabled} />;
}
