"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, ShieldQuestion, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { registerUserAction } from "@/actions/auth-recovery";
import { SECURITY_QUESTIONS } from "@/lib/constants";
import { GoogleAuthButton } from "./GoogleAuthButton";

export function RegisterForm({ googleEnabled }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [securityQuestion, setSecurityQuestion] = useState(SECURITY_QUESTIONS[0]);
  const [securityAnswer, setSecurityAnswer] = useState("");
  const [error, setError] = useState(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const res = await registerUserAction({
        name,
        username,
        email,
        password,
        securityQuestion,
        securityAnswer,
      });

      if (!res.success) {
        setError(res.error ?? "Registration failed.");
        return;
      }

      toast.success("Account created! Welcome to VaultForge.");
      router.push("/my-projects");
      router.refresh();
    });
  };

  return (
    <div className="max-w-lg mx-auto py-6">
      <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-gradient-to-br from-emerald-400/20 to-sky-500/25 border border-teal-400/35 flex items-center justify-center text-emerald-300">
            <UserPlus className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            Create your <span className="text-gradient">VaultForge</span> account
          </h1>
          <p className="text-xs text-slate-400">
            Includes security-question password recovery &amp; JWT authentication
          </p>
        </div>

        <GoogleAuthButton enabled={googleEnabled} label="Sign up with Google" />

        <div className="relative flex items-center gap-3 text-[11px] uppercase tracking-wider text-slate-500">
          <span className="h-px flex-1 bg-white/10" />
          <span>or register with email</span>
          <span className="h-px flex-1 bg-white/10" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-400/35 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-200">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Rivera"
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Username
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="alex_dev"
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Email
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@example.com"
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="glass-input w-full rounded-xl px-4 py-2.5 pr-10 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label="Toggle password visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-teal-400/20 bg-slate-900/55 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-teal-200">
              <ShieldQuestion className="h-4 w-4 text-emerald-400" />
              Security Question (for password recovery — no OTP)
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] uppercase tracking-wider text-slate-400">
                Choose a Question
              </label>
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
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] uppercase tracking-wider text-slate-400">
                Your Secret Answer
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={securityAnswer}
                onChange={(e) => setSecurityAnswer(e.target.value)}
                placeholder="Stored securely hashed (case-insensitive)"
                className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="btn-gradient w-full py-3 rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating account...
              </>
            ) : (
              "Create Account"
            )}
          </button>
        </form>

        <p className="text-center text-xs text-slate-400">
          Already have an account?{" "}
          <Link href="/login" className="text-teal-300 font-semibold hover:text-teal-200">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
