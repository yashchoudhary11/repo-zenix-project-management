import { z } from "zod";

const optionalUrlSchema = z
  .string()
  .trim()
  .transform((v) => v || "")
  .refine(
    (v) => v === "" || v.startsWith("http://") || v.startsWith("https://"),
    "Must start with http:// or https://"
  );

export const projectInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Title must be at least 2 characters")
    .max(100, "Title must be under 100 characters"),
  thumbnail: z
    .string()
    .trim()
    .min(1, "Thumbnail image is required")
    .refine(
      (v) =>
        v.startsWith("http://") ||
        v.startsWith("https://") ||
        v.startsWith("data:image/"),
      "Thumbnail must be a valid uploaded image or URL"
    ),
  snapshots: z
    .array(
      z
        .string()
        .trim()
        .refine(
          (v) =>
            v.startsWith("http://") ||
            v.startsWith("https://") ||
            v.startsWith("data:image/"),
          "Snapshot must be a valid image URL"
        )
    )
    .max(3, "Maximum 3 snapshots allowed")
    .default([]),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(4000, "Description must be under 4000 characters"),
  skills: z.string().trim().min(1, "Add at least one skill (comma-separated)"),
  developedBy: z
    .string()
    .trim()
    .max(100, "Developer name must be under 100 characters")
    .optional()
    .default(""),
  liveLink: optionalUrlSchema.optional().default(""),
  repoLink: optionalUrlSchema.optional().default(""),
  isPrivate: z.boolean().default(false),
});

export const securityQuestionSetupSchema = z.object({
  securityQuestion: z
    .string()
    .trim()
    .min(5, "Please select or enter a security question")
    .max(200),
  securityAnswer: z
    .string()
    .trim()
    .min(2, "Security answer must be at least 2 characters")
    .max(120),
});

export const resetPasswordWithQuestionSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  securityAnswer: z.string().trim().min(2, "Enter your security answer"),
  newPassword: z
    .string()
    .min(8, "New password must be at least 8 characters")
    .max(128),
});

export const ratingSchema = z.object({
  projectId: z.string().min(1),
  value: z.number().int().min(1).max(5),
});

export function normalizeSecurityAnswer(answer) {
  return String(answer ?? "").trim().toLowerCase().replace(/\s+/g, " ");
}
