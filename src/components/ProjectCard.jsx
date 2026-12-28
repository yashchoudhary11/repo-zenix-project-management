"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import {
  Code2,
  ExternalLink,
  Eye,
  EyeOff,
  Lock,
  Pencil,
  Trash2,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";
import {
  deleteProjectAction,
  toggleProjectPrivacyAction,
} from "@/actions/projects";
import { GitHubIcon } from "./GitHubIcon";
import { RatingBadge } from "./RatingBadge";
import { safeUrl } from "@/lib/format";

export function ProjectCard({
  project,
  canManage = false,
  showPrivacyBadge = false,
  onChanged,
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isPending, startTransition] = useTransition();

  const liveHref = safeUrl(project.liveLink);
  const repoHref = safeUrl(project.repoLink);
  const developerName = project.developedBy?.trim() || project.postBy.name;
  const postByLabel = project.postBy.username
    ? `@${project.postBy.username}`
    : project.postBy.name;

  const handleTogglePrivacy = () => {
    startTransition(async () => {
      const res = await toggleProjectPrivacyAction(project.id);
      if (!res.success || !res.data) {
        toast.error(res.error ?? "Failed to update visibility.");
        return;
      }
      toast.success(
        res.data.isPrivate
          ? "Project set to Private (hidden from public feed)."
          : "Project is now Public (visible in feed)."
      );
      onChanged?.();
    });
  };

  const handleDelete = () => {
    startTransition(async () => {
      const res = await deleteProjectAction(project.id);
      if (!res.success) {
        toast.error(res.error ?? "Failed to delete project.");
        return;
      }
      toast.success("Project deleted.");
      setConfirmDelete(false);
      onChanged?.();
    });
  };

  return (
    <article className="glass-card rounded-2xl overflow-hidden flex flex-col h-full group">
      <Link
        href={`/projects/${project.id}`}
        className="relative block aspect-[16/10] w-full overflow-hidden bg-slate-900/80"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={project.thumbnail}
          alt={project.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/15 to-transparent" />

        <div className="absolute top-3 right-3 z-10">
          <RatingBadge rating={project.rating} ratingCount={project.ratingCount} />
        </div>

        {(showPrivacyBadge || project.isPrivate) && (
          <div className="absolute top-3 left-3 z-10">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold backdrop-blur-md border ${
                project.isPrivate
                  ? "bg-amber-950/85 text-amber-300 border-amber-400/40"
                  : "bg-emerald-950/80 text-emerald-300 border-emerald-400/35"
              }`}
            >
              {project.isPrivate ? (
                <>
                  <Lock className="h-3 w-3" /> Private
                </>
              ) : (
                <>
                  <Eye className="h-3 w-3" /> Public
                </>
              )}
            </span>
          </div>
        )}
      </Link>

      <div className="p-5 flex-1 flex flex-col gap-4">
        <div className="space-y-2">
          <Link href={`/projects/${project.id}`} className="block">
            <h3 className="text-lg font-bold text-white tracking-tight line-clamp-1 group-hover:text-teal-300 transition-colors">
              {project.title}
            </h3>
          </Link>
          <p className="text-sm text-slate-300/85 line-clamp-2 leading-relaxed">
            {project.description}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {project.skills.slice(0, 5).map((skill) => (
            <span
              key={skill}
              className="skill-chip px-2.5 py-1 rounded-full text-[11px] font-medium tracking-wide"
            >
              {skill}
            </span>
          ))}
          {project.skills.length > 5 && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-white/5 border border-white/10 text-slate-300">
              +{project.skills.length - 5}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 pt-3 mt-auto border-t border-white/10 text-xs">
          <div className="min-w-0">
            <span className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-slate-400">
              <Code2 className="h-3 w-3 text-emerald-400" />
              Developed by
            </span>
            <p className="text-slate-100 font-medium truncate mt-0.5">{developerName}</p>
          </div>
          <div className="min-w-0">
            <span className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-slate-400">
              <UserCheck className="h-3 w-3 text-sky-400" />
              Post by
            </span>
            <p className="text-teal-200 font-medium truncate mt-0.5">{postByLabel}</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 pt-1">
          {liveHref ? (
            <a
              href={liveHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gradient flex-1 py-2 px-3 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-1.5"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              View
            </a>
          ) : (
            <Link
              href={`/projects/${project.id}`}
              className="btn-gradient flex-1 py-2 px-3 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-1.5"
            >
              <Eye className="h-3.5 w-3.5" />
              View Details
            </Link>
          )}

          {repoHref ? (
            <a
              href={repoHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-2 px-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 bg-slate-900/75 hover:bg-slate-800/90 text-slate-100 border border-sky-400/25 hover:border-sky-400/50 transition-all"
            >
              <GitHubIcon className="h-3.5 w-3.5" />
              GitHub
            </a>
          ) : (
            <span className="flex-1 py-2 px-3 rounded-xl text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 bg-slate-900/40 text-slate-500 border border-white/5 cursor-not-allowed">
              <GitHubIcon className="h-3.5 w-3.5" />
              No Repo
            </span>
          )}
        </div>

        {canManage && (
          <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/10">
            <button
              type="button"
              disabled={isPending}
              onClick={handleTogglePrivacy}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer disabled:opacity-50 ${
                project.isPrivate
                  ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/30 hover:bg-emerald-500/25"
                  : "bg-amber-500/15 text-amber-300 border-amber-400/30 hover:bg-amber-500/25"
              }`}
            >
              {project.isPrivate ? (
                <>
                  <Eye className="h-3.5 w-3.5" /> Make Public
                </>
              ) : (
                <>
                  <EyeOff className="h-3.5 w-3.5" /> Set Private
                </>
              )}
            </button>

            <div className="flex items-center gap-1.5">
              <Link
                href={`/projects/${project.id}/edit`}
                className="p-1.5 rounded-lg bg-sky-500/15 text-sky-300 border border-sky-400/25 hover:bg-sky-500/25 transition-colors"
                title="Edit project"
              >
                <Pencil className="h-3.5 w-3.5" />
              </Link>

              {confirmDelete ? (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={handleDelete}
                    className="px-2 py-1 rounded-lg bg-rose-500 text-white text-[11px] font-semibold hover:bg-rose-400 cursor-pointer disabled:opacity-50"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="px-2 py-1 rounded-lg bg-white/10 text-slate-300 text-[11px] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="p-1.5 rounded-lg bg-rose-500/15 text-rose-300 border border-rose-400/25 hover:bg-rose-500/25 transition-colors cursor-pointer"
                  title="Delete project"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
