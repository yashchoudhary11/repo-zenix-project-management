"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  FolderKanban,
  KeyRound,
  LogOut,
  Menu,
  Plus,
  ShieldCheck,
  Sparkles,
  User as UserIcon,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { authClient, signOut } from "@/lib/auth-client";
import { getInitials } from "@/lib/format";

export function Navbar({ user }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const navLinks = [
    { href: "/", label: "Feed", show: true },
    { href: "/my-projects", label: "My Projects", show: Boolean(user) },
    { href: "/admin", label: "Admin", show: user?.role === "ADMIN" },
  ].filter((item) => item.show);

  const handleLogout = () => {
    startTransition(async () => {
      try {
        await signOut();
        setMenuOpen(false);
        setMobileOpen(false);
        toast.success("Signed out successfully");
        router.push("/");
        router.refresh();
      } catch {
        toast.error("Failed to sign out");
      }
    });
  };

  const handleCopyJwt = async () => {
    try {
      const { data, error } = await authClient.token();
      if (error || !data?.token) {
        toast.error("Could not fetch JWT token.");
        return;
      }
      await navigator.clipboard.writeText(data.token);
      toast.success("JWT token copied to clipboard!");
      setMenuOpen(false);
    } catch {
      toast.error("Clipboard copy failed.");
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-teal-400/15 bg-slate-950/70 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 group shrink-0"
          onClick={() => setMobileOpen(false)}
        >
          <span className="h-9 w-9 rounded-xl bg-gradient-to-br from-emerald-400 via-teal-400 to-sky-500 flex items-center justify-center shadow-[0_0_24px_rgba(20,184,166,0.45)] group-hover:scale-105 transition-transform">
            <FolderKanban className="h-5 w-5 text-slate-950 stroke-[2.2]" />
          </span>
          <span className="text-lg font-bold tracking-tight">
            <span className="text-white">Repo</span>
            <span className="text-gradient">Zenix</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1.5">
          {navLinks.map((link) => {
            const active =
              link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3.5 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-1.5 ${
                  active
                    ? "bg-teal-400/15 text-teal-200 border border-teal-400/30 shadow-[0_0_16px_rgba(45,212,191,0.12)]"
                    : "text-slate-300 hover:text-white hover:bg-white/5 border border-transparent"
                }`}
              >
                {link.href === "/admin" && <ShieldCheck className="h-4 w-4 text-sky-400" />}
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <Link
                href="/projects/new"
                className="btn-gradient px-4 py-2 rounded-xl text-sm flex items-center gap-1.5"
              >
                <Plus className="h-4 w-4 stroke-[2.5]" />
                Post Project
              </Link>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl glass-input hover:border-teal-400/40 cursor-pointer"
                >
                  {user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.image}
                      alt={user.name}
                      className="h-7 w-7 rounded-lg object-cover border border-teal-400/30"
                    />
                  ) : (
                    <span className="h-7 w-7 rounded-lg bg-gradient-to-br from-emerald-500/30 to-sky-500/30 border border-teal-400/35 flex items-center justify-center text-xs font-semibold text-teal-200">
                      {getInitials(user.name)}
                    </span>
                  )}
                  <span className="text-sm font-medium text-slate-100 max-w-[120px] truncate">
                    {user.username ? `@${user.username}` : user.name}
                  </span>
                </button>

                {menuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setMenuOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-64 rounded-2xl glass-panel p-2 z-50 border border-teal-400/25">
                      <div className="px-3 py-2.5 border-b border-white/10 mb-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-white truncate">
                            {user.name}
                          </p>
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                              user.role === "ADMIN"
                                ? "bg-sky-500/20 text-sky-300 border border-sky-400/35"
                                : "bg-emerald-500/15 text-emerald-300 border border-emerald-400/30"
                            }`}
                          >
                            {user.role}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 truncate mt-0.5">
                          {user.email}
                        </p>
                      </div>

                      <Link
                        href="/my-projects"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-200 hover:bg-teal-400/10 hover:text-teal-200 transition-colors"
                      >
                        <UserIcon className="h-4 w-4" />
                        My Projects &amp; Security
                      </Link>

                      {user.role === "ADMIN" && (
                        <Link
                          href="/admin"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-sky-200 hover:bg-sky-400/10 transition-colors"
                        >
                          <ShieldCheck className="h-4 w-4" />
                          Admin Dashboard
                        </Link>
                      )}

                      <button
                        type="button"
                        onClick={handleCopyJwt}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-200 hover:bg-teal-400/10 hover:text-teal-200 transition-colors cursor-pointer text-left"
                      >
                        <KeyRound className="h-4 w-4" />
                        Copy JWT Token
                      </button>

                      <button
                        type="button"
                        disabled={isPending}
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3 py-2 mt-1 rounded-xl text-sm text-rose-300 hover:bg-rose-500/15 transition-colors cursor-pointer text-left disabled:opacity-50"
                      >
                        <LogOut className="h-4 w-4" />
                        {isPending ? "Signing out..." : "Logout"}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="px-4 py-2 rounded-xl text-sm font-medium text-slate-200 hover:text-white border border-teal-400/20 hover:border-teal-400/40 hover:bg-teal-400/10 transition-all"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="btn-gradient px-4 py-2 rounded-xl text-sm flex items-center gap-1.5"
              >
                <Sparkles className="h-4 w-4" />
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle menu"
          className="md:hidden p-2 rounded-xl glass-input text-slate-200"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-teal-400/15 bg-slate-950/92 backdrop-blur-2xl px-4 py-4 space-y-2">
          {navLinks.map((link) => {
            const active =
              link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-4 py-2.5 rounded-xl text-sm font-medium ${
                  active
                    ? "bg-teal-400/15 text-teal-200 border border-teal-400/30"
                    : "text-slate-300 hover:bg-white/5"
                }`}
              >
                {link.label}
              </Link>
            );
          })}

          {user ? (
            <div className="pt-2 border-t border-white/10 space-y-2">
              <div className="px-4 py-1 text-xs text-slate-400">
                Signed in as <span className="text-teal-300">{user.email}</span> ({user.role})
              </div>
              <Link
                href="/projects/new"
                onClick={() => setMobileOpen(false)}
                className="btn-gradient w-full py-2.5 rounded-xl text-sm flex items-center justify-center gap-1.5"
              >
                <Plus className="h-4 w-4" />
                Post Project
              </Link>
              <button
                type="button"
                onClick={handleCopyJwt}
                className="w-full py-2.5 rounded-xl text-sm text-teal-200 border border-teal-400/25 bg-teal-400/10 flex items-center justify-center gap-2"
              >
                <KeyRound className="h-4 w-4" />
                Copy JWT Token
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleLogout}
                className="w-full py-2.5 rounded-xl text-sm text-rose-300 border border-rose-400/25 bg-rose-500/10 flex items-center justify-center gap-2"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          ) : (
            <div className="pt-2 border-t border-white/10 flex flex-col gap-2">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="w-full py-2.5 rounded-xl text-sm font-medium text-center text-slate-200 border border-teal-400/25 bg-white/5"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileOpen(false)}
                className="btn-gradient w-full py-2.5 rounded-xl text-sm text-center"
              >
                Create Account
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
