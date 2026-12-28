import Link from "next/link";
import { FolderKanban } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-teal-400/10 bg-slate-950/55 backdrop-blur-lg mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <span className="h-6 w-6 rounded-lg bg-gradient-to-br from-emerald-400 to-sky-500 flex items-center justify-center">
            <FolderKanban className="h-3.5 w-3.5 text-slate-950" />
          </span>
          <span className="font-semibold text-slate-200">RepoZenix</span>
          <span>— Built for post your work and show to everyone. </span>
        </div>
        <div className="flex items-center gap-5">
          <Link href="/" className="hover:text-teal-300 transition-colors">
            Public Feed
          </Link>
          <Link href="/my-projects" className="hover:text-teal-300 transition-colors">
            My Projects
          </Link>
          <Link href="/forgot-password" className="hover:text-teal-300 transition-colors">
            Reset Password
          </Link>
        </div>
      </div>
    </footer>
  );
}
