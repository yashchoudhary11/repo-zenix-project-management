"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  FolderKanban,
  Lock,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { adminDeleteUserAction } from "@/actions/admin";
import {
  deleteProjectAction,
  toggleProjectPrivacyAction,
} from "@/actions/projects";
import { RatingBadge } from "./RatingBadge";
import { formatRelativeDate } from "@/lib/format";

export function AdminDashboardClient({ data, currentAdminId }) {
  const router = useRouter();
  const [tab, setTab] = useState("projects");
  const [confirmProjectId, setConfirmProjectId] = useState(null);
  const [confirmUserId, setConfirmUserId] = useState(null);
  const [isPending, startTransition] = useTransition();

  const handleTogglePrivacy = (projectId) => {
    startTransition(async () => {
      const res = await toggleProjectPrivacyAction(projectId);
      if (!res.success || !res.data) {
        toast.error(res.error ?? "Failed to update visibility.");
        return;
      }
      toast.success(
        res.data.isPrivate
          ? "Project set to Private."
          : "Project set to Public."
      );
      router.refresh();
    });
  };

  const handleDeleteProject = (projectId) => {
    startTransition(async () => {
      const res = await deleteProjectAction(projectId);
      if (!res.success) {
        toast.error(res.error ?? "Failed to delete project.");
        return;
      }
      toast.success("Project deleted.");
      setConfirmProjectId(null);
      router.refresh();
    });
  };

  const handleDeleteUser = (userId) => {
    startTransition(async () => {
      const res = await adminDeleteUserAction(userId);
      if (!res.success) {
        toast.error(res.error ?? "Failed to delete user.");
        return;
      }
      toast.success("User and all their projects were deleted.");
      setConfirmUserId(null);
      router.refresh();
    });
  };

  return (
    <div className="space-y-8">
      <section className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-sky-500/20 text-sky-300 border border-sky-400/35">
            <ShieldCheck className="h-3.5 w-3.5" />
            Administrator Console
          </span>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Admin <span className="text-gradient">Control Center</span>
          </h1>
          <p className="text-sm text-slate-300">
            Moderate any user&apos;s project visibility, remove projects, or delete user
            accounts across the platform.
          </p>
        </div>
      </section>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-sky-400" /> Users
          </p>
          <p className="text-3xl font-extrabold text-white mt-2">{data.stats.totalUsers}</p>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <FolderKanban className="h-3.5 w-3.5 text-cyan-400" /> All Projects
          </p>
          <p className="text-3xl font-extrabold text-cyan-300 mt-2">
            {data.stats.totalProjects}
          </p>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Eye className="h-3.5 w-3.5 text-emerald-400" /> Public
          </p>
          <p className="text-3xl font-extrabold text-emerald-400 mt-2">
            {data.stats.publicProjects}
          </p>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5 text-amber-300" /> Private
          </p>
          <p className="text-3xl font-extrabold text-amber-300 mt-2">
            {data.stats.privateProjects}
          </p>
        </div>
      </section>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setTab("projects")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center gap-2 ${
            tab === "projects"
              ? "bg-teal-400/20 text-teal-100 border-teal-400/45"
              : "bg-slate-900/55 text-slate-400 border-white/10 hover:text-white"
          }`}
        >
          <FolderKanban className="h-4 w-4" />
          Manage Projects ({data.projects.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("users")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center gap-2 ${
            tab === "users"
              ? "bg-sky-400/20 text-sky-100 border-sky-400/45"
              : "bg-slate-900/55 text-slate-400 border-white/10 hover:text-white"
          }`}
        >
          <Users className="h-4 w-4" />
          Manage Users ({data.users.length})
        </button>
      </div>

      {tab === "projects" && (
        <section className="glass-panel rounded-3xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 bg-slate-950/60 text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="py-3.5 px-5">Project</th>
                  <th className="py-3.5 px-4">Posted By</th>
                  <th className="py-3.5 px-4">Rating</th>
                  <th className="py-3.5 px-4">Visibility</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data.projects.map((project) => (
                  <tr key={project.id} className="hover:bg-white/[0.03] transition-colors">
                    <td className="py-3.5 px-5">
                      <Link
                        href={`/projects/${project.id}`}
                        className="flex items-center gap-3 group"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={project.thumbnail}
                          alt={project.title}
                          className="h-10 w-16 rounded-lg object-cover border border-teal-400/20 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-white group-hover:text-teal-300 truncate max-w-[200px]">
                            {project.title}
                          </p>
                          <p className="text-xs text-slate-400 truncate max-w-[200px]">
                            Dev: {project.developedBy || project.postBy.name}
                          </p>
                        </div>
                      </Link>
                    </td>
                    <td className="py-3.5 px-4 text-xs">
                      <p className="text-slate-100 font-medium">{project.postBy.name}</p>
                      <p className="text-slate-400">{project.postBy.email}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <RatingBadge rating={project.rating} size="sm" />
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                          project.isPrivate
                            ? "bg-amber-950/70 text-amber-300 border-amber-400/35"
                            : "bg-emerald-950/70 text-emerald-300 border-emerald-400/35"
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
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleTogglePrivacy(project.id)}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer disabled:opacity-50 ${
                            project.isPrivate
                              ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/30 hover:bg-emerald-500/25"
                              : "bg-amber-500/15 text-amber-300 border-amber-400/30 hover:bg-amber-500/25"
                          }`}
                        >
                          {project.isPrivate ? (
                            <>
                              <Eye className="h-3.5 w-3.5" /> Public
                            </>
                          ) : (
                            <>
                              <EyeOff className="h-3.5 w-3.5" /> Private
                            </>
                          )}
                        </button>

                        {confirmProjectId === project.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() => handleDeleteProject(project.id)}
                              className="px-2.5 py-1.5 rounded-lg bg-rose-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmProjectId(null)}
                              className="px-2 py-1.5 rounded-lg bg-white/10 text-slate-300 text-xs cursor-pointer"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmProjectId(project.id)}
                            className="p-1.5 rounded-lg bg-rose-500/15 text-rose-300 border border-rose-400/25 hover:bg-rose-500/25 cursor-pointer"
                            title="Delete project"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {data.projects.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-sm text-slate-400">
                      No projects found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === "users" && (
        <section className="glass-panel rounded-3xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 bg-slate-950/60 text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="py-3.5 px-5">User</th>
                  <th className="py-3.5 px-4">Role</th>
                  <th className="py-3.5 px-4">Projects</th>
                  <th className="py-3.5 px-4">Joined</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data.users.map((u) => {
                  const isSelf = u.id === currentAdminId;
                  return (
                    <tr key={u.id} className="hover:bg-white/[0.03] transition-colors">
                      <td className="py-3.5 px-5">
                        <p className="font-semibold text-white">
                          {u.name}{" "}
                          {isSelf && (
                            <span className="text-[10px] text-teal-300 ml-1">(You)</span>
                          )}
                        </p>
                        <p className="text-xs text-slate-400">
                          {u.username ? `@${u.username} · ` : ""}
                          {u.email}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full uppercase border ${
                            u.role === "ADMIN"
                              ? "bg-sky-500/20 text-sky-300 border-sky-400/35"
                              : "bg-emerald-500/15 text-emerald-300 border-emerald-400/30"
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-200 font-medium">
                        {u.projectCount}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-400">
                        {formatRelativeDate(u.createdAt)}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        {isSelf ? (
                          <span className="text-xs text-slate-500">Protected</span>
                        ) : confirmUserId === u.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() => handleDeleteUser(u.id)}
                              className="px-2.5 py-1.5 rounded-lg bg-rose-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                            >
                              Confirm Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmUserId(null)}
                              className="px-2 py-1.5 rounded-lg bg-white/10 text-slate-300 text-xs cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmUserId(u.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-500/15 text-rose-300 border border-rose-400/25 hover:bg-rose-500/25 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete User
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
