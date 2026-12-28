"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Loader2,
  ShieldQuestion,
} from "lucide-react";
import { toast } from "sonner";
import {
  getSecurityQuestionByEmailAction,
  resetPasswordWithSecurityQuestionAction,
} from "@/actions/auth-recovery";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [question, setQuestion] = useState("");
  const [securityAnswer, setSecurityAnswer] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState(null);
  const [isPending, startTransition] = useTransition();

  const handleFindQuestion = (e) => {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const res = await getSecurityQuestionByEmailAction(email);
      if (!res.success || !res.question) {
        setError(res.error ?? "Could not find security question.");
        return;
      }
      setQuestion(res.question);
      setStep(2);
    });
  };

  const handleResetPassword = (e) => {
    e.preventDefault();
    setError(null);

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    startTransition(async () => {
      const res = await resetPasswordWithSecurityQuestionAction({
        email,
        securityAnswer,
        newPassword,
      });

      if (!res.success) {
        setError(res.error ?? "Failed to reset password.");
        return;
      }

      toast.success("Password reset successfully! Please sign in.");
      setStep(3);
    });
  };

  return (
    <div className="max-w-md mx-auto py-10">
      <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-gradient-to-br from-emerald-400/20 to-sky-500/25 border border-teal-400/35 flex items-center justify-center text-sky-300">
            {step === 3 ? (
              <CheckCircle2 className="h-6 w-6 text-emerald-400" />
            ) : (
              <ShieldQuestion className="h-6 w-6" />
            )}
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            {step === 3 ? "Password Updated" : "Forgot Password"}
          </h1>
          <p className="text-xs text-slate-400">
            {step === 1 && "Enter your email to load your security question (no OTP needed)."}
            {step === 2 && "Answer your security question and choose a new password."}
            {step === 3 && "Your password has been securely hashed and updated."}
          </p>
        </div>

        {step !== 3 && (
          <div className="flex items-center justify-center gap-2 text-[11px] font-semibold">
            <span
              className={`px-2.5 py-1 rounded-full border ${
                step === 1
                  ? "bg-teal-400/20 border-teal-400/45 text-teal-200"
                  : "bg-emerald-500/15 border-emerald-400/30 text-emerald-300"
              }`}
            >
              1. Email
            </span>
            <span className="h-px w-6 bg-white/15" />
            <span
              className={`px-2.5 py-1 rounded-full border ${
                step === 2
                  ? "bg-teal-400/20 border-teal-400/45 text-teal-200"
                  : "bg-white/5 border-white/10 text-slate-500"
              }`}
            >
              2. Security Answer
            </span>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-rose-400/35 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-200">
            {error}
          </div>
        )}

        {step === 1 && (
          <form onSubmit={handleFindQuestion} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Account Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="btn-gradient w-full py-3 rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Looking up account...
                </>
              ) : (
                "Continue"
              )}
            </button>

            <div className="rounded-xl border border-sky-400/20 bg-sky-500/5 p-3 text-[11px] text-slate-400">
              Seeded demo tip: <code className="text-teal-200">liam@vaultforge.dev</code> answer is{" "}
              <code className="text-teal-200">seattle</code>.
            </div>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div className="rounded-2xl border border-teal-400/25 bg-teal-500/10 p-3.5 space-y-1">
              <span className="text-[10px] uppercase tracking-wider text-teal-300 font-semibold">
                Your Security Question
              </span>
              <p className="text-sm font-medium text-white">{question}</p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Security Answer
              </label>
              <input
                type="text"
                required
                value={securityAnswer}
                onChange={(e) => setSecurityAnswer(e.target.value)}
                placeholder="Type your answer"
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat new password"
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="btn-gradient w-full py-3 rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Verifying &amp; Resetting...
                </>
              ) : (
                <>
                  <KeyRound className="h-4 w-4" />
                  Reset Password
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setStep(1);
                setError(null);
              }}
              className="w-full py-2 text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              Use a different email
            </button>
          </form>
        )}

        {step === 3 && (
          <button
            type="button"
            onClick={() => router.push("/login")}
            className="btn-gradient w-full py-3 rounded-xl text-sm cursor-pointer"
          >
            Go to Sign in
          </button>
        )}

        <div className="pt-1 text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-teal-300 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
