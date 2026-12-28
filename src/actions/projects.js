"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/session";
import { skillsInputToArray } from "@/lib/format";
import { projectInputSchema, ratingSchema } from "@/lib/validation";
import { getDocId } from "@/lib/mongo-helpers";
import { Project } from "@/models/Project";
import { ProjectRating } from "@/models/ProjectRating";
import { User } from "@/models/User";

function formatZodErrors(err) {
  const fieldErrors = {};
  for (const issue of err.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}

async function attachAuthors(docs) {
  if (!docs || docs.length === 0) return [];

  const uniqueIds = Array.from(new Set(docs.map((d) => String(d.postById)).filter(Boolean)));
  const orConditions = [];
  for (const uid of uniqueIds) {
    if (mongoose.Types.ObjectId.isValid(uid)) {
      orConditions.push({ _id: new mongoose.Types.ObjectId(uid) });
    }
    orConditions.push({ _id: uid });
    orConditions.push({ id: uid });
  }

  const users =
    orConditions.length > 0 ? await User.find({ $or: orConditions }).lean() : [];

  const userMap = new Map();
  for (const u of users) {
    const id = getDocId(u);
    userMap.set(id, {
      id,
      name: u.name ?? "Unknown User",
      username: u.username ?? null,
      email: u.email ?? "",
      image: u.image ?? null,
    });
    if (u._id) {
      userMap.set(String(u._id), {
        id,
        name: u.name ?? "Unknown User",
        username: u.username ?? null,
        email: u.email ?? "",
        image: u.image ?? null,
      });
    }
  }

  return docs.map((doc) => ({
    id: String(doc._id),
    title: doc.title,
    thumbnail: doc.thumbnail,
    snapshots: Array.isArray(doc.snapshots) ? doc.snapshots.slice(0, 3) : [],
    description: doc.description,
    skills: Array.isArray(doc.skills) ? doc.skills : [],
    developedBy: doc.developedBy ?? null,
    liveLink: doc.liveLink ?? null,
    repoLink: doc.repoLink ?? null,
    rating: Number(doc.rating ?? 0),
    ratingCount: Number(doc.ratingCount ?? 0),
    isPrivate: Boolean(doc.isPrivate),
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : new Date().toISOString(),
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : new Date().toISOString(),
    postBy: userMap.get(String(doc.postById)) ?? {
      id: String(doc.postById),
      name: "Unknown User",
      username: null,
      email: "",
      image: null,
    },
    userRating: null,
  }));
}

export async function getPublicProjects(options) {
  try {
    await connectDB();
    const query = options?.query?.trim() ?? "";
    const skillFilter = options?.skill?.trim().toLowerCase() ?? "";
    const sort = options?.sort ?? "newest";

    const filter = { isPrivate: false };
    if (query) {
      filter.title = { $regex: query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
    }

    const sortSpec =
      sort === "rating"
        ? { rating: -1, ratingCount: -1, createdAt: -1 }
        : { createdAt: -1 };

    const docs = await Project.find(filter).sort(sortSpec).lean();
    const serialized = await attachAuthors(docs);

    if (!skillFilter) return serialized;
    return serialized.filter((p) =>
      p.skills.some((s) => s.toLowerCase() === skillFilter)
    );
  } catch (err) {
    console.error("getPublicProjects error:", err?.message ?? err);
    return [];
  }
}

export async function getMyProjects() {
  const user = await getCurrentUser();
  if (!user) return [];

  await connectDB();
  const docs = await Project.find({ postById: user.id })
    .sort({ createdAt: -1 })
    .lean();

  return attachAuthors(docs);
}

export async function getProjectById(id) {
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }

  await connectDB();
  const user = await getCurrentUser();
  const doc = await Project.findById(id).lean();
  if (!doc) return null;

  if (doc.isPrivate) {
    if (!user || (String(doc.postById) !== user.id && user.role !== "ADMIN")) {
      return null;
    }
  }

  const [serialized] = await attachAuthors([doc]);

  if (user) {
    const existingRating = await ProjectRating.findOne({
      projectId: doc._id,
      userId: user.id,
    }).lean();
    serialized.userRating = existingRating?.value ?? null;
  }

  return serialized;
}

export async function createProjectAction(payload) {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, error: "You must be signed in to post a project." };
  }

  const parsed = projectInputSchema.safeParse({
    ...payload,
    snapshots: (payload.snapshots ?? []).filter((s) => s.trim().length > 0).slice(0, 3),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: formatZodErrors(parsed.error),
    };
  }

  const skillsArray = skillsInputToArray(parsed.data.skills);
  if (skillsArray.length === 0) {
    return {
      success: false,
      error: "Please enter at least one skill.",
      fieldErrors: { skills: "Add at least one skill separated by commas." },
    };
  }

  await connectDB();

  const project = await Project.create({
    title: parsed.data.title,
    thumbnail: parsed.data.thumbnail,
    snapshots: parsed.data.snapshots,
    description: parsed.data.description,
    skills: skillsArray,
    developedBy: parsed.data.developedBy || null,
    liveLink: parsed.data.liveLink || null,
    repoLink: parsed.data.repoLink || null,
    isPrivate: parsed.data.isPrivate,
    postById: user.id,
    rating: 0,
    ratingCount: 0,
  });

  revalidatePath("/");
  revalidatePath("/my-projects");
  revalidatePath("/admin");

  return { success: true, data: { id: String(project._id) } };
}

export async function updateProjectAction(projectId, payload) {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, error: "You must be signed in to update a project." };
  }

  if (!mongoose.Types.ObjectId.isValid(projectId)) {
    return { success: false, error: "Project not found." };
  }

  await connectDB();
  const existing = await Project.findById(projectId).lean();
  if (!existing) {
    return { success: false, error: "Project not found." };
  }

  if (String(existing.postById) !== user.id && user.role !== "ADMIN") {
    return { success: false, error: "You can only update your own projects." };
  }

  const parsed = projectInputSchema.safeParse({
    ...payload,
    snapshots: (payload.snapshots ?? []).filter((s) => s.trim().length > 0).slice(0, 3),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: formatZodErrors(parsed.error),
    };
  }

  const skillsArray = skillsInputToArray(parsed.data.skills);
  if (skillsArray.length === 0) {
    return {
      success: false,
      error: "Please enter at least one skill.",
      fieldErrors: { skills: "Add at least one skill separated by commas." },
    };
  }

  await Project.findByIdAndUpdate(projectId, {
    $set: {
      title: parsed.data.title,
      thumbnail: parsed.data.thumbnail,
      snapshots: parsed.data.snapshots,
      description: parsed.data.description,
      skills: skillsArray,
      developedBy: parsed.data.developedBy || null,
      liveLink: parsed.data.liveLink || null,
      repoLink: parsed.data.repoLink || null,
      isPrivate: parsed.data.isPrivate,
    },
  });

  revalidatePath("/");
  revalidatePath("/my-projects");
  revalidatePath("/admin");
  revalidatePath(`/projects/${projectId}`);

  return { success: true, data: { id: projectId } };
}

export async function deleteProjectAction(projectId) {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, error: "You must be signed in." };
  }

  if (!mongoose.Types.ObjectId.isValid(projectId)) {
    return { success: false, error: "Project not found." };
  }

  await connectDB();
  const existing = await Project.findById(projectId).lean();
  if (!existing) {
    return { success: false, error: "Project not found." };
  }

  if (String(existing.postById) !== user.id && user.role !== "ADMIN") {
    return { success: false, error: "You can only delete your own projects." };
  }

  await Promise.all([
    ProjectRating.deleteMany({ projectId: existing._id }),
    Project.findByIdAndDelete(projectId),
  ]);

  revalidatePath("/");
  revalidatePath("/my-projects");
  revalidatePath("/admin");

  return { success: true };
}

export async function toggleProjectPrivacyAction(projectId, nextIsPrivate) {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, error: "You must be signed in." };
  }

  if (!mongoose.Types.ObjectId.isValid(projectId)) {
    return { success: false, error: "Project not found." };
  }

  await connectDB();
  const existing = await Project.findById(projectId).lean();
  if (!existing) {
    return { success: false, error: "Project not found." };
  }

  if (String(existing.postById) !== user.id && user.role !== "ADMIN") {
    return {
      success: false,
      error: "Not authorized to change this project's visibility.",
    };
  }

  const targetState =
    typeof nextIsPrivate === "boolean" ? nextIsPrivate : !existing.isPrivate;

  await Project.findByIdAndUpdate(projectId, {
    $set: { isPrivate: targetState },
  });

  revalidatePath("/");
  revalidatePath("/my-projects");
  revalidatePath("/admin");
  revalidatePath(`/projects/${projectId}`);

  return { success: true, data: { isPrivate: targetState } };
}

export async function rateProjectAction(projectId, value) {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, error: "Sign in to rate projects." };
  }

  const parsed = ratingSchema.safeParse({ projectId, value });
  if (!parsed.success || !mongoose.Types.ObjectId.isValid(parsed.data.projectId)) {
    return { success: false, error: "Rating must be a number between 1 and 5." };
  }

  await connectDB();
  const project = await Project.findById(parsed.data.projectId).lean();
  if (!project) {
    return { success: false, error: "Project not found." };
  }

  if (project.isPrivate && String(project.postById) !== user.id && user.role !== "ADMIN") {
    return { success: false, error: "You cannot rate a private project." };
  }

  await ProjectRating.updateOne(
    { projectId: project._id, userId: user.id },
    { $set: { value: parsed.data.value } },
    { upsert: true }
  );

  const agg = await ProjectRating.aggregate([
    { $match: { projectId: project._id } },
    {
      $group: {
        _id: "$projectId",
        avgRating: { $avg: "$value" },
        ratingCount: { $sum: 1 },
      },
    },
  ]);

  const avgRating = Number((agg[0]?.avgRating ?? 0).toFixed(1));
  const ratingCount = Number(agg[0]?.ratingCount ?? 0);

  await Project.findByIdAndUpdate(project._id, {
    $set: { rating: avgRating, ratingCount },
  });

  revalidatePath("/");
  revalidatePath("/my-projects");
  revalidatePath("/admin");
  revalidatePath(`/projects/${parsed.data.projectId}`);

  return {
    success: true,
    data: { rating: avgRating, ratingCount, userRating: parsed.data.value },
  };
}
