import { Star } from "lucide-react";
import { getRatingMeta } from "@/lib/format";

export function RatingBadge({
  rating,
  ratingCount,
  showCount = false,
  size = "md",
}) {
  const meta = getRatingMeta(rating);

  const sizeClass =
    size === "lg"
      ? "px-3.5 py-1.5 text-sm gap-1.5"
      : size === "sm"
      ? "px-2 py-0.5 text-[11px] gap-1"
      : "px-2.5 py-1 text-xs gap-1.5";

  return (
    <span
      title={
        rating > 0
          ? `Rated ${meta.display} / 5 (${meta.label})`
          : "Not rated yet"
      }
      className={`inline-flex items-center font-bold rounded-full backdrop-blur-md ${sizeClass} ${meta.badgeClass}`}
    >
      <Star
        className={`${size === "lg" ? "h-4 w-4" : "h-3.5 w-3.5"} ${
          rating > 0 ? "fill-current" : ""
        }`}
      />
      <span>{meta.display}</span>
      {rating > 0 && <span className="opacity-70 font-medium">/5</span>}
      {showCount && typeof ratingCount === "number" && ratingCount > 0 && (
        <span className="opacity-70 font-normal">({ratingCount})</span>
      )}
    </span>
  );
}
