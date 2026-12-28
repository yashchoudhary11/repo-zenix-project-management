"use client";

import { useState } from "react";
import { X, ZoomIn } from "lucide-react";

export function SnapshotGallery({ snapshots, title }) {
  const [activeImage, setActiveImage] = useState(null);

  if (!snapshots || snapshots.length === 0) return null;

  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-teal-300">
        Project Snapshots ({snapshots.length})
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {snapshots.map((src, idx) => (
          <button
            key={`${src}-${idx}`}
            type="button"
            onClick={() => setActiveImage(src)}
            className="group relative aspect-[16/10] rounded-2xl overflow-hidden border border-teal-400/20 bg-slate-900/70 hover:border-teal-400/50 transition-all cursor-pointer"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={`${title} snapshot ${idx + 1}`}
              className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-slate-950/0 group-hover:bg-slate-950/45 transition-colors flex items-center justify-center">
              <ZoomIn className="h-6 w-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </button>
        ))}
      </div>

      {activeImage && (
        <div
          className="fixed inset-0 z-[100] bg-slate-950/90 backdrop-blur-lg flex items-center justify-center p-4"
          onClick={() => setActiveImage(null)}
        >
          <button
            type="button"
            onClick={() => setActiveImage(null)}
            aria-label="Close preview"
            className="absolute top-5 right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
          >
            <X className="h-6 w-6" />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={activeImage}
            alt="Snapshot preview"
            className="max-h-[85vh] max-w-[92vw] rounded-2xl border border-teal-400/30 shadow-2xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
