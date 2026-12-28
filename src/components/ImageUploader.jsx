"use client";

import { useRef, useState } from "react";
import { ImagePlus, Link2, Loader2, Trash2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { uploadImageAction } from "@/actions/upload";

export function ImageUploader({
  label,
  value,
  onChange,
  required = false,
  helperText,
  compact = false,
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [urlMode, setUrlMode] = useState(false);
  const [draftUrl, setDraftUrl] = useState(value);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await uploadImageAction(formData);
      if (res.error || !res.url) {
        toast.error(res.error ?? "Upload failed.");
        if (res.cloudinaryMissing) {
          setUrlMode(true);
        }
        return;
      }
      onChange(res.url);
      setDraftUrl(res.url);
      toast.success("Uploaded to Cloudinary!");
    } catch {
      toast.error("Failed to upload image.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const applyUrl = () => {
    const trimmed = draftUrl.trim();
    if (!trimmed) {
      onChange("");
      return;
    }
    if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
      toast.error("Enter a valid image URL starting with http:// or https://");
      return;
    }
    onChange(trimmed);
    toast.success("Image URL applied.");
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
          {label} {required && <span className="text-emerald-400">*</span>}
        </label>
        <button
          type="button"
          onClick={() => {
            setDraftUrl(value);
            setUrlMode((prev) => !prev);
          }}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-300 hover:text-teal-200 cursor-pointer"
        >
          {urlMode ? (
            <>
              <UploadCloud className="h-3.5 w-3.5" /> Cloudinary Upload
            </>
          ) : (
            <>
              <Link2 className="h-3.5 w-3.5" /> Paste URL
            </>
          )}
        </button>
      </div>

      {value ? (
        <div
          className={`relative rounded-2xl overflow-hidden border border-teal-400/25 bg-slate-900/80 ${
            compact ? "h-32" : "h-48"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt={label} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
          <button
            type="button"
            onClick={() => {
              onChange("");
              setDraftUrl("");
            }}
            className="absolute top-2 right-2 p-1.5 rounded-lg bg-rose-950/85 border border-rose-400/35 text-rose-300 hover:bg-rose-900 cursor-pointer"
            title="Remove image"
          >
            <Trash2 className="h-4 w-4" />
          </button>
          <span className="absolute bottom-2 left-2 text-[10px] px-2 py-0.5 rounded-full bg-slate-950/80 border border-teal-400/25 text-teal-200 truncate max-w-[85%]">
            {value.includes("res.cloudinary.com") ? "Cloudinary" : "Image Ready"}
          </span>
        </div>
      ) : urlMode ? (
        <div className="flex gap-2">
          <input
            type="url"
            value={draftUrl}
            onChange={(e) => setDraftUrl(e.target.value)}
            placeholder="https://images.unsplash.com/..."
            className="glass-input flex-1 rounded-xl px-3.5 py-2.5 text-sm"
          />
          <button
            type="button"
            onClick={applyUrl}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-teal-500/20 text-teal-200 border border-teal-400/35 hover:bg-teal-500/30 cursor-pointer"
          >
            Use
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className={`w-full rounded-2xl border border-dashed border-teal-400/35 bg-slate-900/45 hover:bg-teal-500/10 hover:border-teal-400/60 transition-all flex flex-col items-center justify-center gap-2 text-center cursor-pointer disabled:opacity-60 ${
            compact ? "h-32 px-3" : "h-44 px-4"
          }`}
        >
          {uploading ? (
            <>
              <Loader2 className="h-6 w-6 text-teal-300 animate-spin" />
              <span className="text-xs font-medium text-teal-200">
                Uploading to Cloudinary...
              </span>
            </>
          ) : (
            <>
              <span className="h-10 w-10 rounded-xl bg-teal-500/15 border border-teal-400/30 flex items-center justify-center text-teal-300">
                <ImagePlus className="h-5 w-5" />
              </span>
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-slate-200">
                  Click to upload image
                </p>
                <p className="text-[11px] text-slate-400">
                  PNG, JPG, WebP up to 5 MB via Cloudinary
                </p>
              </div>
            </>
          )}
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        onChange={handleFileChange}
        className="hidden"
      />

      {helperText && <p className="text-[11px] text-slate-400">{helperText}</p>}
    </div>
  );
}
