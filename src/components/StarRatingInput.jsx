"use client";

import { useState, useTransition } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { rateProjectAction } from "@/actions/projects";
import { getRatingMeta } from "@/lib/format";

export function StarRatingInput({
  projectId,
  initialRating,
  initialCount,
  initialUserRating,
  isAuthenticated,
}) {
  const [hovered, setHovered] = useState(0);
  const [avgRating, setAvgRating] = useState(initialRating);
  const [count, setCount] = useState(initialCount);
  const [userRating, setUserRating] = useState(initialUserRating);
  const [isPending, startTransition] = useTransition();

  const meta = getRatingMeta(avgRating);

  const handleRate = (value) => {
    if (!isAuthenticated) {
      toast.error("Please sign in to rate this project.");
      return;
    }

    startTransition(async () => {
      const res = await rateProjectAction(projectId, value);
      if (!res.success || !res.data) {
        toast.error(res.error ?? "Failed to save rating.");
        return;
      }
      setAvgRating(res.data.rating);
      setCount(res.data.ratingCount);
      setUserRating(res.data.userRating);
      toast.success(`Rated ${value}/5 — average is now ${res.data.rating.toFixed(1)}`);
    });
  };

  const activeValue = hovered || userRating || 0;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-baseline gap-2">
          <span className={`text-3xl font-extrabold tabular-nums ${meta.textClass}`}>
            {avgRating > 0 ? avgRating.toFixed(1) : "—"}
          </span>
          <span className="text-sm text-slate-400">/ 5.0</span>
          <span className="text-xs px-2 py-0.5 rounded-full border border-white/10 bg-white/5 text-slate-300">
            {count} {count === 1 ? "rating" : "ratings"}
          </span>
        </div>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${meta.badgeClass}`}>
          {meta.label}
        </span>
      </div>

      <div className="h-2 w-full rounded-full bg-slate-800/80 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${meta.barClass}`}
          style={{ width: `${(Math.min(5, Math.max(0, avgRating)) / 5) * 100}%` }}
        />
      </div>

      <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-slate-400">
          {isAuthenticated
            ? userRating
              ? `Your rating: ${userRating}/5 (click to update)`
              : "Rate this project (1–5):"
            : "Sign in to submit your rating"}
        </span>
        <div className="flex items-center gap-1" onMouseLeave={() => setHovered(0)}>
          {[1, 2, 3, 4, 5].map((star) => {
            const filled = star <= activeValue;
            const starColor =
              activeValue >= 4
                ? "text-emerald-400 fill-emerald-400"
                : activeValue >= 3
                ? "text-yellow-300 fill-yellow-300"
                : "text-orange-400 fill-orange-400";

            return (
              <button
                key={star}
                type="button"
                disabled={isPending}
                onMouseEnter={() => setHovered(star)}
                onClick={() => handleRate(star)}
                aria-label={`Rate ${star} out of 5`}
                className="p-1 rounded-lg hover:bg-white/10 transition-transform hover:scale-110 disabled:opacity-50 cursor-pointer"
              >
                <Star
                  className={`h-5 w-5 transition-colors ${
                    filled ? starColor : "text-slate-600"
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
