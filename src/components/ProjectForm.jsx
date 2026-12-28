"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Globe, Loader2, Lock, Save, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { createProjectAction, updateProjectAction } from "@/actions/projects";
import { skillsInputToArray } from "@/lib/format";
import { ImageUploader } from "./ImageUploader";

export function ProjectForm({ mode, initialProject }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [title, setTitle] = useState(initialProject?.title ?? "");
  const [thumbnail, setThumbnail] = useState(initialProject?.thumbnail ?? "");
  const [snapshots, setSnapshots] = useState([
    initialProject?.snapshots?.[0] ?? "",
    initialProject?.snapshots?.[1] ?? "",
    initialProject?.snapshots?.[2] ?? "",
  ]);
  const [description, setDescription] = useState(initialProject?.description ?? "");
  const [skillsText, setSkillsText] = useState(
    initialProject?.skills?.join(", ") ?? ""
  );
  const [developedBy, setDevelopedBy] = useState(initialProject?.developedBy ?? "");
  const [liveLink, setLiveLink] = useState(initialProject?.liveLink ?? "");
  const [repoLink, setRepoLink] = useState(initialProject?.repoLink ?? "");
  const [isPrivate, setIsPrivate] = useState(initialProject?.isPrivate ?? false);
  const [fieldErrors, setFieldErrors] = useState({});

  const parsedSkills = skillsInputToArray(skillsText);

  const setSnapshotAt = (index, url) => {
    setSnapshots((prev) => {
      const next = [...prev];
      next[index] = url;
      return next;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFieldErrors({});

    startTransition(async () => {
      const payload = {
        title,
        thumbnail,
        snapshots: snapshots.filter((s) => s.trim().length > 0),
        description,
        skills: skillsText,
        developedBy,
        liveLink,
        repoLink,
        isPrivate,
      };

      const res =
        mode === "create"
          ? await createProjectAction(payload)
          : await updateProjectAction(initialProject.id, payload);

      if (!res.success) {
        if (res.fieldErrors) setFieldErrors(res.fieldErrors);
        toast.error(res.error ?? "Please check your inputs.");
        return;
      }

      toast.success(
        mode === "create"
          ? "Project published successfully!"
          : "Project updated successfully!"
      );
      router.push(isPrivate ? "/my-projects" : `/projects/${res.data.id}`);
      router.refresh();
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          href={
            mode === "edit" && initialProject
              ? `/projects/${initialProject.id}`
              : "/my-projects"
          }
          className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-teal-300 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
        <span className="text-xs px-3 py-1 rounded-full bg-teal-500/15 border border-teal-400/25 text-teal-200 font-medium">
          Cloudinary Powered
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="glass-panel rounded-3xl p-6 sm:p-8 space-y-7"
      >
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {mode === "create" ? (
              <>
                Post a <span className="text-gradient">New Project</span>
              </>
            ) : (
              <>
                Edit <span className="text-gradient">{initialProject?.title}</span>
              </>
            )}
          </h1>
          <p className="text-sm text-slate-400">
            Share your project with the community or mark it Private so only you can view it.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Project Title <span className="text-emerald-400">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. CloudPulse Analytics"
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
            {fieldErrors.title && (
              <p className="text-xs text-rose-400">{fieldErrors.title}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Developed By <span className="text-slate-500">(optional)</span>
            </label>
            <input
              type="text"
              value={developedBy}
              onChange={(e) => setDevelopedBy(e.target.value)}
              placeholder="Leave blank to default to your name"
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
            {fieldErrors.developedBy && (
              <p className="text-xs text-rose-400">{fieldErrors.developedBy}</p>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <ImageUploader
            label="Thumbnail Cover"
            value={thumbnail}
            onChange={setThumbnail}
            required
            helperText="Recommended aspect ratio 16:10. Appears on feed cards and the project banner."
          />
          {fieldErrors.thumbnail && (
            <p className="text-xs text-rose-400">{fieldErrors.thumbnail}</p>
          )}
        </div>

        <div className="space-y-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Snapshots <span className="text-slate-500">(optional — up to 3)</span>
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Showcase screenshots or UI previews inside your project detail gallery.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ImageUploader
              label="Snapshot 1"
              value={snapshots[0]}
              onChange={(url) => setSnapshotAt(0, url)}
              compact
            />
            <ImageUploader
              label="Snapshot 2"
              value={snapshots[1]}
              onChange={(url) => setSnapshotAt(1, url)}
              compact
            />
            <ImageUploader
              label="Snapshot 3"
              value={snapshots[2]}
              onChange={(url) => setSnapshotAt(2, url)}
              compact
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Description <span className="text-emerald-400">*</span>
          </label>
          <textarea
            required
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what your project does, the architecture, and standout features..."
            className="glass-input w-full rounded-xl px-4 py-3 text-sm resize-y"
          />
          {fieldErrors.description && (
            <p className="text-xs text-rose-400">{fieldErrors.description}</p>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Skills / Tech Stack <span className="text-emerald-400">*</span>
          </label>
          <input
            type="text"
            required
            value={skillsText}
            onChange={(e) => setSkillsText(e.target.value)}
            placeholder="Next.js, JavaScript, MongoDB, Mongoose, Tailwind CSS"
            className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
          />
          <p className="text-[11px] text-slate-400">
            Separate skills with commas — automatically converted into an array of rounded tiles.
          </p>
          {fieldErrors.skills && (
            <p className="text-xs text-rose-400">{fieldErrors.skills}</p>
          )}
          {parsedSkills.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {parsedSkills.map((skill) => (
                <span
                  key={skill}
                  className="skill-chip px-3 py-1 rounded-full text-xs font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Live Demo Link
            </label>
            <input
              type="url"
              value={liveLink}
              onChange={(e) => setLiveLink(e.target.value)}
              placeholder="https://your-project.vercel.app"
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
            {fieldErrors.liveLink && (
              <p className="text-xs text-rose-400">{fieldErrors.liveLink}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              GitHub Repo Link
            </label>
            <input
              type="url"
              value={repoLink}
              onChange={(e) => setRepoLink(e.target.value)}
              placeholder="https://github.com/username/repo"
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
            {fieldErrors.repoLink && (
              <p className="text-xs text-rose-400">{fieldErrors.repoLink}</p>
            )}
          </div>
        </div>

        <div className="rounded-2xl p-4 border border-teal-400/20 bg-slate-900/55 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span
              className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 border ${
                isPrivate
                  ? "bg-amber-500/15 border-amber-400/35 text-amber-300"
                  : "bg-emerald-500/15 border-emerald-400/35 text-emerald-300"
              }`}
            >
              {isPrivate ? <Lock className="h-5 w-5" /> : <Globe className="h-5 w-5" />}
            </span>
            <div>
              <p className="text-sm font-semibold text-white">
                {isPrivate ? "Private Project" : "Public Project"}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                {isPrivate
                  ? "Hidden from the public feed. Only visible in My Projects (and Admin dashboard)."
                  : "Visible to everyone in the public feed and searchable by title."}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={isPrivate}
            onClick={() => setIsPrivate((prev) => !prev)}
            className={`relative inline-flex h-7 w-14 shrink-0 rounded-full border transition-colors cursor-pointer ${
              isPrivate
                ? "bg-amber-500/40 border-amber-400/60"
                : "bg-emerald-500/35 border-emerald-400/55"
            }`}
          >
            <span
              className={`inline-block h-5 w-5 rounded-full bg-white shadow-md transform transition-transform mt-[3px] ${
                isPrivate ? "translate-x-8" : "translate-x-1"
              }`}
            />
          </button>
        </div>

        <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-2">
          <Link
            href="/my-projects"
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-sm font-medium text-center text-slate-300 hover:text-white border border-white/10 hover:bg-white/5 transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isPending}
            className="btn-gradient w-full sm:w-auto px-6 py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {mode === "create" ? "Publishing..." : "Saving..."}
              </>
            ) : mode === "create" ? (
              <>
                <Sparkles className="h-4 w-4" />
                Publish Project
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
