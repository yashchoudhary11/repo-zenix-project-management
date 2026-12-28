"use server";

import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/session";
import { findUserByIdQuery, getDocId, userIdMatchFilter } from "@/lib/mongo-helpers";
import { User } from "@/models/User";
import { Project } from "@/models/Project";
import { ProjectRating } from "@/models/ProjectRating";
import { Account } from "@/models/Account";
import { Session } from "@/models/Session";

export async function getAdminDashboardData() {
  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.role !== "ADMIN") {
    return null;
  }

  await connectDB();

  const [users, projects] = await Promise.all([
    User.find({}).sort({ createdAt: -1 }).lean(),
    Project.find({}).sort({ createdAt: -1 }).lean(),
  ]);

  const userMap = new Map();
  const projectCounts = new Map();

  for (const p of projects) {
    const pid = String(p.postById);
    projectCounts.set(pid, (projectCounts.get(pid) ?? 0) + 1);
  }

  for (const u of users) {
    const id = getDocId(u);
    userMap.set(id, {
      id,
      name: u.name ?? "User",
      username: u.username ?? null,
      email: u.email ?? "",
      image: u.image ?? null,
    });
  }

  const publicProjects = projects.filter((p) => !p.isPrivate).length;
  const privateProjects = projects.length - publicProjects;

  return {
    stats: {
      totalUsers: users.length,
      totalProjects: projects.length,
      publicProjects,
      privateProjects,
    },
    users: users.map((u) => {
      const id = getDocId(u);
      return {
        id,
        name: u.name ?? "User",
        email: u.email ?? "",
        username: u.username ?? null,
        role: u.role === "ADMIN" ? "ADMIN" : "USER",
        image: u.image ?? null,
        createdAt: u.createdAt
          ? new Date(u.createdAt).toISOString()
          : new Date().toISOString(),
        projectCount: projectCounts.get(id) ?? 0,
        hasSecurityQuestion: Boolean(u.securityQuestion && u.securityAnswerHash),
      };
    }),
    projects: projects.map((doc) => ({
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
      createdAt: doc.createdAt
        ? new Date(doc.createdAt).toISOString()
        : new Date().toISOString(),
      updatedAt: doc.updatedAt
        ? new Date(doc.updatedAt).toISOString()
        : new Date().toISOString(),
      postBy: userMap.get(String(doc.postById)) ?? {
        id: String(doc.postById),
        name: "Unknown User",
        username: null,
        email: "",
        image: null,
      },
    })),
  };
}

export async function adminDeleteUserAction(userId) {
  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.role !== "ADMIN") {
    return { success: false, error: "Admin access required." };
  }

  if (currentUser.id === userId) {
    return { success: false, error: "You cannot delete your own admin account." };
  }

  await connectDB();
  const target = await User.findOne(findUserByIdQuery(userId)).lean();
  if (!target) {
    return { success: false, error: "User not found." };
  }

  const uidFilter = userIdMatchFilter(userId);
  const userProjects = await Project.find({ postById: userId }).select("_id").lean();
  const projectIds = userProjects.map((p) => p._id);

  await Promise.all([
    projectIds.length > 0
      ? ProjectRating.deleteMany({ projectId: { $in: projectIds } })
      : Promise.resolve(),
    ProjectRating.deleteMany({ userId }),
    Project.deleteMany({ postById: userId }),
    Account.deleteMany({ userId: uidFilter }),
    Session.deleteMany({ userId: uidFilter }),
    User.deleteOne(findUserByIdQuery(userId)),
  ]);

  revalidatePath("/");
  revalidatePath("/my-projects");
  revalidatePath("/admin");

  return { success: true };
}
