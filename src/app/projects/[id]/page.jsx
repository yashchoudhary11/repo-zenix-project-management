import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Code2,
  ExternalLink,
  Eye,
  Lock,
  UserCheck,
} from "lucide-react";
import { getProjectById } from "@/actions/projects";
import { getCurrentUser } from "@/lib/session";
import { formatRelativeDate, safeUrl } from "@/lib/format";
import { GitHubIcon } from "@/components/GitHubIcon";
import { RatingBadge } from "@/components/RatingBadge";
import { StarRatingInput } from "@/components/StarRatingInput";
import { SnapshotGallery } from "@/components/SnapshotGallery";
import { ProjectDetailActions } from "@/components/ProjectDetailActions";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({ params }) {
  const { id } = await params;
  const [project, user] = await Promise.all([
    getProjectById(id),
    getCurrentUser(),
  ]);

  if (!project) {
    notFound();
  }

  const canManage =
    Boolean(user) && (user.id === project.postBy.id || user.role === "ADMIN");
  const liveHref = safeUrl(project.liveLink);
  const repoHref = safeUrl(project.repoLink);
  const developerName = project.developedBy?.trim() || project.postBy.name;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href={project.isPrivate ? "/my-projects" : "/"}
          className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-teal-300 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          {project.isPrivate ? "Back to My Projects" : "Back to Feed"}
        </Link>

        {canManage && (
          <ProjectDetailActions
            projectId={project.id}
            initialIsPrivate={project.isPrivate}
          />
        )}
      </div>

      <article className="glass-panel rounded-3xl overflow-hidden">
        <div className="relative aspect-[16/9] sm:aspect-[21/9] w-full bg-slate-900">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={project.thumbnail}
            alt={project.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />

          <div className="absolute top-4 left-4 flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md border ${
                project.isPrivate
                  ? "bg-amber-950/85 text-amber-300 border-amber-400/40"
                  : "bg-emerald-950/80 text-emerald-300 border-emerald-400/35"
              }`}
            >
              {project.isPrivate ? (
                <>
                  <Lock className="h-3.5 w-3.5" /> Private
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" /> Public
                </>
              )}
            </span>
          </div>

          <div className="absolute top-4 right-4">
            <RatingBadge
              rating={project.rating}
              ratingCount={project.ratingCount}
              showCount
              size="lg"
            />
          </div>

          <div className="absolute bottom-5 left-5 right-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                {project.title}
              </h1>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <Code2 className="h-3.5 w-3.5 text-emerald-400" />
                  Developed by <strong className="text-white">{developerName}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <UserCheck className="h-3.5 w-3.5 text-sky-400" />
                  Post by{" "}
                  <strong className="text-teal-200">
                    {project.postBy.username
                      ? `@${project.postBy.username}`
                      : project.postBy.name}
                  </strong>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  {formatRelativeDate(project.createdAt)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {liveHref && (
                <a
                  href={liveHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-gradient px-5 py-2.5 rounded-xl text-sm flex items-center gap-2"
                >
                  <ExternalLink className="h-4 w-4" />
                  Live View
                </a>
              )}
              {repoHref && (
                <a
                  href={repoHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 bg-slate-900/85 hover:bg-slate-800 text-white border border-sky-400/30 hover:border-sky-400/55 transition-all"
                >
                  <GitHubIcon className="h-4 w-4" />
                  GitHub
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <section className="space-y-2.5">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-teal-300">
                About this project
              </h2>
              <p className="text-slate-200 leading-relaxed whitespace-pre-line text-sm sm:text-base">
                {project.description}
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-teal-300">
                Skills &amp; Technologies
              </h2>
              <div className="flex flex-wrap gap-2">
                {project.skills.map((skill) => (
                  <span
                    key={skill}
                    className="skill-chip px-3.5 py-1.5 rounded-full text-xs font-semibold"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </section>

            <SnapshotGallery snapshots={project.snapshots} title={project.title} />
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-teal-400/20 bg-slate-900/60 p-5 space-y-4">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-teal-300">
                Community Rating
              </h2>
              <StarRatingInput
                projectId={project.id}
                initialRating={project.rating}
                initialCount={project.ratingCount}
                initialUserRating={project.userRating ?? null}
                isAuthenticated={Boolean(user)}
              />
            </div>

            <div className="rounded-2xl border border-white/10 bg-slate-900/45 p-5 space-y-3 text-xs">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Project Metadata
              </h3>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Visibility</span>
                <span
                  className={
                    project.isPrivate
                      ? "text-amber-300 font-semibold"
                      : "text-emerald-300 font-semibold"
                  }
                >
                  {project.isPrivate ? "Private" : "Public"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Developed by</span>
                <span className="text-white font-medium truncate">{developerName}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Post by</span>
                <span className="text-teal-200 font-medium truncate">
                  {project.postBy.username
                    ? `@${project.postBy.username}`
                    : project.postBy.name}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Snapshots</span>
                <span className="text-slate-200">{project.snapshots.length} / 3</span>
              </div>
            </div>
          </aside>
        </div>
      </article>
    </div>
  );
}
