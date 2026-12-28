import { redirect } from "next/navigation";
import { isGoogleAuthEnabled } from "@/lib/auth";
import { getCurrentUser } from "@/lib/session";
import { RegisterForm } from "@/components/RegisterForm";

export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  const user = await getCurrentUser();
  if (user) {
    redirect("/my-projects");
  }

  return <RegisterForm googleEnabled={isGoogleAuthEnabled} />;
}
