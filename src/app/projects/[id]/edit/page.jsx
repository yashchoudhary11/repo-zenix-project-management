import { notFound, redirect } from "next/navigation";
import { getProjectById } from "@/actions/projects";
import { getCurrentUser } from "@/lib/session";
import { ProjectForm } from "@/components/ProjectForm";

export const dynamic = "force-dynamic";

export default async function EditProjectPage({ params }) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const { id } = await params;
  const project = await getProjectById(id);
  if (!project) {
    notFound();
  }

  if (project.postBy.id !== user.id && user.role !== "ADMIN") {
    redirect(`/projects/${id}`);
  }

  return <ProjectForm mode="edit" initialProject={project} />;
}
