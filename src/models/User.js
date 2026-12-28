import mongoose from "mongoose";

// Uses strict: false so Better Auth's MongoDB adapter can manage internal fields
// cleanly in the shared "user" collection without Mongoose validation conflicts.
const userSchema = new mongoose.Schema(
  {
    name: { type: String },
    email: { type: String, index: true },
    emailVerified: { type: Boolean, default: false },
    image: { type: String, default: null },
    username: { type: String, default: null, index: true },
    displayUsername: { type: String, default: null },
    role: { type: String, default: "USER" },
    securityQuestion: { type: String, default: null },
    securityAnswerHash: { type: String, default: null },
  },
  {
    strict: false,
    timestamps: true,
    collection: "user",
  }
);

export const User = mongoose.models.User || mongoose.model("User", userSchema);
