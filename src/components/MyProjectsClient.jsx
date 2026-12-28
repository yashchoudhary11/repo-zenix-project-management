"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Eye,
  FolderLock,
  KeyRound,
  Loader2,
  Lock,
  Plus,
  ShieldQuestion,
} from "lucide-react";
import { toast } from "sonner";
import { saveSecurityQuestionAction } from "@/actions/auth-recovery";
import { authClient } from "@/lib/auth-client";
import { SECURITY_QUESTIONS } from "@/lib/constants";
import { ProjectCard } from "./ProjectCard";

export function MyProjectsClient({ user, projects }) {
  const router = useRouter();
  const [tab, setTab] = useState("all");
  const [showSecurityPanel, setShowSecurityPanel] = useState(
    !user.hasSecurityQuestion
  );
  const [securityQuestion, setSecurityQuestion] = useState(
    user.securityQuestion ?? SECURITY_QUESTIONS[0]
  );
  const [securityAnswer, setSecurityAnswer] = useState("");
  const [jwtPreview, setJwtPreview] = useState(null);
  const [isPending, startTransition] = useTransition();

  const publicCount = projects.filter((p) => !p.isPrivate).length;
  const privateCount = projects.length - publicCount;

  const filtered = projects.filter((p) => {
    if (tab === "public") return !p.isPrivate;
    if (tab === "private") return p.isPrivate;
    return true;
  });

  const handleSaveSecurity = (e) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveSecurityQuestionAction({
        securityQuestion,
        securityAnswer,
      });
      if (!res.success) {
        toast.error(res.error ?? "Failed to save security question.");
        return;
      }
      toast.success("Security question updated for password recovery!");
      setSecurityAnswer("");
      setShowSecurityPanel(false);
      router.refresh();
    });
  };

  const handleFetchJwt = async () => {
    try {
      const { data, error } = await authClient.token();
      if (error || !data?.token) {
        toast.error("Failed to generate JWT token.");
        return;
      }
      setJwtPreview(data.token);
      await navigator.clipboard.writeText(data.token);
      toast.success("Signed JWT token generated & copied!");
    } catch {
      toast.error("Could not retrieve JWT token.");
    }
  };

  return (
    <div className="space-y-8">
      <section className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-sky-500/15 text-sky-300 border border-sky-400/30">
            <FolderLock className="h-3.5 w-3.5" />
            Personal Vault
          </span>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            My <span className="text-gradient">Projects</span>
          </h1>
          <p className="text-sm text-slate-300">
            Manage your public showcase builds and private drafts. Private projects are
            hidden from the public feed and visible only here.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShowSecurityPanel((prev) => !prev)}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold text-teal-200 border border-teal-400/30 bg-teal-400/10 hover:bg-teal-400/20 flex items-center gap-1.5 cursor-pointer"
          >
            <ShieldQuestion className="h-4 w-4" />
            Security &amp; JWT
          </button>
          <Link
            href="/projects/new"
            className="btn-gradient px-5 py-2.5 rounded-xl text-sm flex items-center gap-2"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            Post Project
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card rounded-2xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-400">Total Projects</p>
            <p className="text-3xl font-extrabold text-white mt-1">{projects.length}</p>
          </div>
          <span className="h-11 w-11 rounded-xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-300">
            <FolderLock className="h-5 w-5" />
          </span>
        </div>

        <div className="glass-card rounded-2xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-400">Public in Feed</p>
            <p className="text-3xl font-extrabold text-emerald-400 mt-1">{publicCount}</p>
          </div>
          <span className="h-11 w-11 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
            <Eye className="h-5 w-5" />
          </span>
        </div>

        <div className="glass-card rounded-2xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-400">Private Only</p>
            <p className="text-3xl font-extrabold text-amber-300 mt-1">{privateCount}</p>
          </div>
          <span className="h-11 w-11 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-300">
            <Lock className="h-5 w-5" />
          </span>
        </div>
      </section>

      {showSecurityPanel && (
        <section className="glass-panel rounded-3xl p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 border border-teal-400/25">
          <form onSubmit={handleSaveSecurity} className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <ShieldQuestion className="h-5 w-5 text-emerald-400" />
                Password Recovery Question
              </h2>
              {user.hasSecurityQuestion && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300 bg-emerald-500/15 border border-emerald-400/30 px-2 py-0.5 rounded-full">
                  <CheckCircle2 className="h-3 w-3" /> Configured
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">
              Used on the Forgot Password page instead of OTP. Answers are stored hashed.
            </p>
            <select
              value={securityQuestion}
              onChange={(e) => setSecurityQuestion(e.target.value)}
              className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm bg-slate-950"
            >
              {SECURITY_QUESTIONS.map((q) => (
                <option key={q} value={q} className="bg-slate-900 text-white">
                  {q}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              minLength={2}
              value={securityAnswer}
              onChange={(e) => setSecurityAnswer(e.target.value)}
              placeholder="Enter new security answer"
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
            <button
              type="submit"
              disabled={isPending}
              className="btn-gradient px-5 py-2 rounded-xl text-xs flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save Security Question
            </button>
          </form>

          <div className="space-y-4 lg:border-l lg:border-white/10 lg:pl-6">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-sky-400" />
              Better Auth JWT Token
            </h2>
            <p className="text-xs text-slate-400">
              Your session supports signed EdDSA (Ed25519) JWTs via Better Auth&apos;s JWT
              plugin and <code className="text-teal-300">/api/auth/jwks</code> endpoint.
            </p>
            <button
              type="button"
              onClick={handleFetchJwt}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-sky-500/15 text-sky-200 border border-sky-400/35 hover:bg-sky-500/25 transition-colors cursor-pointer"
            >
              Generate &amp; Copy Signed JWT
            </button>
            {jwtPreview && (
              <div className="rounded-xl bg-slate-950/90 border border-teal-400/20 p-3 font-mono text-[10px] text-teal-200 break-all max-h-24 overflow-auto">
                {jwtPreview}
              </div>
            )}
          </div>
        </section>
      )}

      <div className="flex items-center gap-2">
        {[
          { id: "all", label: `All (${projects.length})` },
          { id: "public", label: `Public (${publicCount})` },
          { id: "private", label: `Private (${privateCount})` },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
              tab === item.id
                ? "bg-teal-400/20 text-teal-100 border-teal-400/45"
                : "bg-slate-900/55 text-slate-400 border-white/10 hover:text-white"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {filtered.length > 0 ? (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              canManage
              showPrivacyBadge
              onChanged={() => router.refresh()}
            />
          ))}
        </section>
      ) : (
        <section className="glass-panel rounded-3xl p-12 text-center space-y-4">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-teal-500/15 border border-teal-400/25 flex items-center justify-center text-teal-300">
            <Plus className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-white">No projects in this view yet</h2>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            Post your first project with a Cloudinary thumbnail, up to 3 snapshots,
            comma-separated skills, and live/GitHub links.
          </p>
          <Link
            href="/projects/new"
            className="btn-gradient inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm"
          >
            <Plus className="h-4 w-4" />
            Post Your First Project
          </Link>
        </section>
      )}
    </div>
  );
}
