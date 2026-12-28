import mongoose from "mongoose";

// Mapped to Better Auth's "account" collection (strict: false for compatibility).
const accountSchema = new mongoose.Schema(
  {
    accountId: { type: String },
    providerId: { type: String },
    userId: { type: mongoose.Schema.Types.Mixed, index: true },
    password: { type: String, default: null },
  },
  {
    strict: false,
    timestamps: true,
    collection: "account",
  }
);

export const Account =
  mongoose.models.Account || mongoose.model("Account", accountSchema);
