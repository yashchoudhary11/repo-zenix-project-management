export function skillsInputToArray(input) {
  if (Array.isArray(input)) {
    return input.map((s) => String(s).trim()).filter(Boolean).slice(0, 15);
  }
  const seen = new Set();
  const result = [];
  for (const part of String(input ?? "").split(",")) {
    const trimmed = part.trim();
    const key = trimmed.toLowerCase();
    if (trimmed && !seen.has(key)) {
      seen.add(key);
      result.push(trimmed);
    }
  }
  return result.slice(0, 15);
}

export function getRatingMeta(rating) {
  const num = Number(rating);
  const clamped = Math.max(0, Math.min(5, Number.isFinite(num) ? num : 0));

  if (clamped === 0) {
    return {
      tone: "neutral",
      label: "Unrated",
      display: "New",
      textClass: "text-cyan-300",
      badgeClass:
        "bg-slate-900/80 text-cyan-300 border border-cyan-400/30 shadow-[0_0_16px_rgba(34,211,238,0.12)]",
      dotClass: "bg-cyan-400",
      barClass: "bg-gradient-to-r from-cyan-500 to-teal-400",
    };
  }

  if (clamped >= 4) {
    return {
      tone: "green",
      label: "Excellent",
      display: clamped.toFixed(1),
      textClass: "text-emerald-400",
      badgeClass:
        "bg-emerald-950/85 text-emerald-300 border border-emerald-400/45 shadow-[0_0_20px_rgba(16,185,129,0.28)]",
      dotClass: "bg-emerald-400",
      barClass: "bg-gradient-to-r from-emerald-500 to-teal-400",
    };
  }

  if (clamped >= 2.5) {
    return {
      tone: "yellow",
      label: "Good",
      display: clamped.toFixed(1),
      textClass: "text-yellow-300",
      badgeClass:
        "bg-yellow-950/85 text-yellow-300 border border-yellow-400/45 shadow-[0_0_20px_rgba(250,204,21,0.24)]",
      dotClass: "bg-yellow-400",
      barClass: "bg-gradient-to-r from-yellow-500 to-amber-300",
    };
  }

  return {
    tone: "orange",
    label: "Needs Work",
    display: clamped.toFixed(1),
    textClass: "text-orange-400",
    badgeClass:
      "bg-orange-950/85 text-orange-300 border border-orange-400/45 shadow-[0_0_20px_rgba(249,115,22,0.26)]",
    dotClass: "bg-orange-400",
    barClass: "bg-gradient-to-r from-orange-500 to-amber-500",
  };
}

export function formatRelativeDate(date) {
  const d = typeof date === "string" ? new Date(date) : date;
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays < 1) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 30) return `${diffDays}d ago`;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function safeUrl(url) {
  if (!url) return null;
  const trimmed = String(url).trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return null;
}

export function getInitials(name) {
  if (!name) return "U";
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
