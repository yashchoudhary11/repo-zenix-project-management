import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    thumbnail: {
      type: String,
      required: true,
      trim: true,
    },
    snapshots: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length <= 3,
        message: "Maximum 3 snapshots are allowed.",
      },
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 4000,
    },
    skills: {
      type: [String],
      default: [],
    },
    developedBy: {
      type: String,
      trim: true,
      default: null,
    },
    postById: {
      type: String,
      required: true,
      index: true,
    },
    liveLink: {
      type: String,
      trim: true,
      default: null,
    },
    repoLink: {
      type: String,
      trim: true,
      default: null,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    ratingCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    isPrivate: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
    collection: "projects",
  }
);

projectSchema.index({ title: "text" });
projectSchema.index({ isPrivate: 1, createdAt: -1 });

export const Project =
  mongoose.models.Project || mongoose.model("Project", projectSchema);
