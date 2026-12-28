import mongoose from "mongoose";

// Mapped to Better Auth's "session" collection (strict: false for compatibility).
const sessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.Mixed, index: true },
    token: { type: String, index: true },
    expiresAt: { type: Date },
  },
  {
    strict: false,
    timestamps: true,
    collection: "session",
  }
);

export const Session =
  mongoose.models.Session || mongoose.model("Session", sessionSchema);
