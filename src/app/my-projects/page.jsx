import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { getMyProjects } from "@/actions/projects";
import { MyProjectsClient } from "@/components/MyProjectsClient";

export const dynamic = "force-dynamic";

export default async function MyProjectsPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const projects = await getMyProjects();

  return <MyProjectsClient user={user} projects={projects} />;
}
