import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { ProjectForm } from "@/components/ProjectForm";

export const dynamic = "force-dynamic";

export default async function NewProjectPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  return <ProjectForm mode="create" />;
}
