import mongoose from "mongoose";

const projectRatingSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    userId: {
      type: String,
      required: true,
      index: true,
    },
    value: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
  },
  {
    timestamps: true,
    collection: "project_ratings",
  }
);

projectRatingSchema.index({ projectId: 1, userId: 1 }, { unique: true });

export const ProjectRating =
  mongoose.models.ProjectRating ||
  mongoose.model("ProjectRating", projectRatingSchema);
