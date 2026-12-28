import { getPublicProjects } from "@/actions/projects";
import { getCurrentUser } from "@/lib/session";
import { FeedClient } from "@/components/FeedClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [projects, user] = await Promise.all([
    getPublicProjects(),
    getCurrentUser(),
  ]);

  return (
    <FeedClient
      initialProjects={projects}
      isAuthenticated={Boolean(user)}
    />
  );
}
