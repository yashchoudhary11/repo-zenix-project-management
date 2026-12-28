"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Search, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { ProjectCard } from "./ProjectCard";

export function FeedClient({ initialProjects, isAuthenticated }) {
  const [search, setSearch] = useState("");
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [sortBy, setSortBy] = useState("newest");

  const allSkills = useMemo(() => {
    const counts = new Map();
    for (const p of initialProjects) {
      for (const s of p.skills) {
        const key = s.trim();
        if (key) counts.set(key, (counts.get(key) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name]) => name);
  }, [initialProjects]);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = initialProjects.filter((p) => {
      const matchTitle = q === "" || p.title.toLowerCase().includes(q);
      const matchSkill =
        !selectedSkill ||
        p.skills.some((s) => s.toLowerCase() === selectedSkill.toLowerCase());
      return matchTitle && matchSkill;
    });

    if (sortBy === "rating") {
      return [...list].sort(
        (a, b) => b.rating - a.rating || b.ratingCount - a.ratingCount
      );
    }

    return [...list].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [initialProjects, search, selectedSkill, sortBy]);

  return (
    <div className="space-y-8">
      <section className="glass-panel rounded-3xl p-6 sm:p-10 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-gradient-to-br from-emerald-400/20 to-sky-500/25 blur-3xl"
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
              <Sparkles className="h-3.5 w-3.5" />
              Public Project Showcase Feed
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-[1.12]">
              Discover &amp; manage{" "}
              <span className="text-gradient">standout builds</span>
            </h1>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Explore community projects with color-coded quality ratings, live previews,
              source repositories, and skill stacks — or keep your works-in-progress private
              inside your personal vault.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href={isAuthenticated ? "/projects/new" : "/register"}
              className="btn-gradient px-5 py-3 rounded-xl text-sm flex items-center gap-2"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              {isAuthenticated ? "Post Your Project" : "Join & Post Project"}
            </Link>
            {isAuthenticated && (
              <Link
                href="/my-projects"
                className="px-5 py-3 rounded-xl text-sm font-semibold text-teal-200 border border-teal-400/30 bg-teal-400/10 hover:bg-teal-400/20 transition-colors"
              >
                My Projects
              </Link>
            )}
          </div>
        </div>

        <div className="relative z-10 mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-300">
          <span className="font-semibold text-slate-400 uppercase tracking-wider text-[10px]">
            Rating Color Guide:
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
            <span className="text-emerald-300 font-semibold">4.0 – 5.0</span> Green
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-yellow-300 shadow-[0_0_8px_rgba(253,224,71,0.6)]" />
            <span className="text-yellow-300 font-semibold">2.5 – 3.9</span> Yellow
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-orange-400 shadow-[0_0_8px_rgba(251,146,60,0.6)]" />
            <span className="text-orange-300 font-semibold">1.0 – 2.4</span> Orange
          </span>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-teal-300/80 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects by title..."
              className="glass-input w-full rounded-2xl pl-11 pr-10 py-3 text-sm"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 glass-input rounded-2xl px-3 py-2 shrink-0">
            <SlidersHorizontal className="h-4 w-4 text-sky-400" />
            <button
              type="button"
              onClick={() => setSortBy("newest")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                sortBy === "newest"
                  ? "bg-teal-400/20 text-teal-200 border border-teal-400/35"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Newest
            </button>
            <button
              type="button"
              onClick={() => setSortBy("rating")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                sortBy === "rating"
                  ? "bg-emerald-400/20 text-emerald-200 border border-emerald-400/35"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Top Rated
            </button>
          </div>
        </div>

        {allSkills.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedSkill(null)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer border ${
                selectedSkill === null
                  ? "bg-gradient-to-r from-emerald-500/25 to-sky-500/25 border-teal-400/50 text-white"
                  : "bg-slate-900/50 border-white/10 text-slate-400 hover:text-white hover:border-teal-400/30"
              }`}
            >
              All ({initialProjects.length})
            </button>
            {allSkills.map((skill) => (
              <button
                key={skill}
                type="button"
                onClick={() =>
                  setSelectedSkill((prev) => (prev === skill ? null : skill))
                }
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer border ${
                  selectedSkill === skill
                    ? "bg-gradient-to-r from-emerald-500/25 to-sky-500/25 border-teal-400/50 text-teal-100"
                    : "bg-slate-900/50 border-white/10 text-slate-300 hover:text-white hover:border-teal-400/30"
                }`}
              >
                {skill}
              </button>
            ))}
          </div>
        )}
      </section>

      {filteredProjects.length > 0 ? (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </section>
      ) : (
        <section className="glass-panel rounded-3xl p-12 text-center space-y-3">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-teal-500/15 border border-teal-400/25 flex items-center justify-center text-teal-300">
            <Search className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-white">No projects match your search</h2>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            {initialProjects.length === 0
              ? "No public projects yet. Ensure MongoDB is running and run node scripts/seed.mjs (or post your first project!)."
              : "Try clearing the title search or skill filter to browse all public projects."}
          </p>
          {(search || selectedSkill) && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setSelectedSkill(null);
              }}
              className="mt-2 px-4 py-2 rounded-xl text-xs font-semibold text-teal-200 border border-teal-400/30 bg-teal-400/10 hover:bg-teal-400/20 cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </section>
      )}
    </div>
  );
}
