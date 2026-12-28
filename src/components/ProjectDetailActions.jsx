"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  deleteProjectAction,
  toggleProjectPrivacyAction,
} from "@/actions/projects";

export function ProjectDetailActions({ projectId, initialIsPrivate }) {
  const router = useRouter();
  const [isPrivate, setIsPrivate] = useState(initialIsPrivate);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleTogglePrivacy = () => {
    startTransition(async () => {
      const res = await toggleProjectPrivacyAction(projectId);
      if (!res.success || !res.data) {
        toast.error(res.error ?? "Failed to update visibility.");
        return;
      }
      setIsPrivate(res.data.isPrivate);
      toast.success(
        res.data.isPrivate
          ? "Project is now Private (hidden from public feed)."
          : "Project is now Public (visible in feed)."
      );
      router.refresh();
    });
  };

  const handleDelete = () => {
    startTransition(async () => {
      const res = await deleteProjectAction(projectId);
      if (!res.success) {
        toast.error(res.error ?? "Failed to delete project.");
        return;
      }
      toast.success("Project deleted.");
      router.push("/my-projects");
      router.refresh();
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <button
        type="button"
        disabled={isPending}
        onClick={handleTogglePrivacy}
        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-50 ${
          isPrivate
            ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/35 hover:bg-emerald-500/25"
            : "bg-amber-500/15 text-amber-300 border-amber-400/35 hover:bg-amber-500/25"
        }`}
      >
        {isPending ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : isPrivate ? (
          <Eye className="h-3.5 w-3.5" />
        ) : (
          <EyeOff className="h-3.5 w-3.5" />
        )}
        {isPrivate ? "Make Public" : "Set Private"}
      </button>

      <Link
        href={`/projects/${projectId}/edit`}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-sky-500/15 text-sky-200 border border-sky-400/30 hover:bg-sky-500/25 transition-colors"
      >
        <Pencil className="h-3.5 w-3.5" />
        Edit
      </Link>

      {confirmDelete ? (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={isPending}
            onClick={handleDelete}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-rose-500 text-white hover:bg-rose-400 cursor-pointer disabled:opacity-50"
          >
            Confirm Delete
          </button>
          <button
            type="button"
            onClick={() => setConfirmDelete(false)}
            className="px-3 py-2 rounded-xl text-xs text-slate-300 bg-white/10 hover:bg-white/15 cursor-pointer"
          >
            Cancel
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirmDelete(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-rose-500/15 text-rose-300 border border-rose-400/30 hover:bg-rose-500/25 transition-colors cursor-pointer"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete
        </button>
      )}
    </div>
  );
}
