import mongoose from "mongoose";
import { hashPassword } from "better-auth/crypto";
import { readFileSync } from "node:fs";
import path from "node:path";

function loadEnv() {
  try {
    const envPath = path.join(process.cwd(), ".env");
    const content = readFileSync(envPath, "utf-8");
    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const idx = trimmed.indexOf("=");
      if (idx === -1) continue;
      const key = trimmed.slice(0, idx).trim();
      const val = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  } catch {
    // rely on existing env
  }
}

loadEnv();

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error("Error: MONGODB_URI is not set in .env");
  process.exit(1);
}

function normalizeAnswer(answer) {
  return String(answer).trim().toLowerCase().replace(/\s+/g, " ");
}

const userSchema = new mongoose.Schema({}, { strict: false, collection: "user" });
const accountSchema = new mongoose.Schema({}, { strict: false, collection: "account" });
const projectSchema = new mongoose.Schema(
  {
    title: String,
    thumbnail: String,
    snapshots: [String],
    description: String,
    skills: [String],
    developedBy: String,
    postById: String,
    liveLink: String,
    repoLink: String,
    rating: Number,
    ratingCount: Number,
    isPrivate: Boolean,
  },
  { timestamps: true, collection: "projects" }
);
const ratingSchema = new mongoose.Schema(
  {
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project" },
    userId: String,
    value: Number,
  },
  { timestamps: true, collection: "project_ratings" }
);

const User = mongoose.models.User || mongoose.model("User", userSchema);
const Account = mongoose.models.Account || mongoose.model("Account", accountSchema);
const Project = mongoose.models.Project || mongoose.model("Project", projectSchema);
const ProjectRating =
  mongoose.models.ProjectRating || mongoose.model("ProjectRating", ratingSchema);

async function upsertUser({
  name,
  email,
  username,
  password,
  role,
  securityQuestion,
  securityAnswer,
}) {
  const existing = await User.findOne({ email: email.toLowerCase() }).lean();
  if (existing) return existing;

  const now = new Date();
  const passwordHash = await hashPassword(password);
  const answerHash = await hashPassword(normalizeAnswer(securityAnswer));

  const created = await User.create({
    name,
    email: email.toLowerCase(),
    emailVerified: true,
    username: username.toLowerCase(),
    displayUsername: username,
    role,
    securityQuestion,
    securityAnswerHash: answerHash,
    createdAt: now,
    updatedAt: now,
  });

  await Account.create({
    accountId: String(created._id),
    providerId: "credential",
    userId: created._id,
    password: passwordHash,
    createdAt: now,
    updatedAt: now,
  });

  return created.toObject();
}

async function main() {
  console.log("Connecting to MongoDB:", MONGODB_URI);
  await mongoose.connect(MONGODB_URI);

  const admin = await upsertUser({
    name: "Aria Vance",
    email: "admin@vaultforge.dev",
    username: "aria_admin",
    password: "AdminPassword123!",
    role: "ADMIN",
    securityQuestion: "What is your favorite programming language?",
    securityAnswer: "typescript",
  });

  const dev1 = await upsertUser({
    name: "Liam Chen",
    email: "liam@vaultforge.dev",
    username: "liamcodes",
    password: "Password123!",
    role: "USER",
    securityQuestion: "What city were you born in?",
    securityAnswer: "seattle",
  });

  const dev2 = await upsertUser({
    name: "Maya Patel",
    email: "maya@vaultforge.dev",
    username: "mayabuilds",
    password: "Password123!",
    role: "USER",
    securityQuestion: "What was the name of your first pet?",
    securityAnswer: "milo",
  });

  const seedProjects = [
    {
      title: "CloudPulse Telemetry",
      thumbnail:
        "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
      snapshots: [
        "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
      ],
      description:
        "Real-time distributed infrastructure observability dashboard built with Next.js Server Actions, MongoDB aggregations, anomaly alerts, and multi-region latency heatmaps.",
      skills: ["Next.js", "JavaScript", "MongoDB", "Mongoose", "Tailwind CSS"],
      developedBy: "Liam Chen",
      postById: String(dev1._id),
      liveLink: "https://nextjs.org",
      repoLink: "https://github.com/vercel/next.js",
      isPrivate: false,
      ratingValues: [
        { userId: String(admin._id), value: 5 },
        { userId: String(dev2._id), value: 5 },
      ],
    },
    {
      title: "NeuralCanvas Studio",
      thumbnail:
        "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
      snapshots: [
        "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=1200&q=80",
      ],
      description:
        "Browser-native shader playground and AI-assisted texture generator with live node graphs, instant GLSL compilation, and Cloudinary gallery export.",
      skills: ["React", "WebGL", "Three.js", "Cloudinary", "GLSL"],
      developedBy: "Maya Patel",
      postById: String(dev2._id),
      liveLink: "https://threejs.org",
      repoLink: "https://github.com/mrdoob/three.js",
      isPrivate: false,
      ratingValues: [
        { userId: String(admin._id), value: 4 },
        { userId: String(dev1._id), value: 5 },
      ],
    },
    {
      title: "DevFlow Sprint Board",
      thumbnail:
        "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=80",
      snapshots: [
        "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80",
      ],
      description:
        "Collaborative agile sprint tracker featuring keyboard-first workflows, GitHub PR automation, velocity forecasts, and role-based team permissions.",
      skills: ["Next.js", "Better Auth", "MongoDB", "Zod", "JavaScript"],
      developedBy: "Aria Vance",
      postById: String(admin._id),
      liveLink: "https://github.com",
      repoLink: "https://github.com/better-auth/better-auth",
      isPrivate: false,
      ratingValues: [
        { userId: String(dev1._id), value: 4 },
        { userId: String(dev2._id), value: 3 },
      ],
    },
    {
      title: "EdgeCache CLI",
      thumbnail:
        "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80",
      snapshots: [
        "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80",
      ],
      description:
        "Zero-config terminal utility to inspect, warm, and purge distributed CDN caches across multiple edge providers with colorful diff reports.",
      skills: ["Node.js", "Rust", "CLI", "Redis", "Docker"],
      developedBy: "Liam Chen",
      postById: String(dev1._id),
      liveLink: "https://nodejs.org",
      repoLink: "https://github.com/nodejs/node",
      isPrivate: false,
      ratingValues: [
        { userId: String(admin._id), value: 3 },
        { userId: String(dev2._id), value: 3 },
      ],
    },
    {
      title: "SyntaxSnap Snippets",
      thumbnail:
        "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=1200&q=80",
      snapshots: [],
      description:
        "Lightweight early-beta code snippet organizer with tag filters and quick share links. Currently iterating on syntax themes and mobile search ergonomics.",
      skills: ["Vue", "JavaScript", "Express", "CSS"],
      developedBy: "Maya Patel",
      postById: String(dev2._id),
      liveLink: "https://vuejs.org",
      repoLink: "https://github.com/vuejs/core",
      isPrivate: false,
      ratingValues: [
        { userId: String(admin._id), value: 2 },
        { userId: String(dev1._id), value: 2 },
      ],
    },
    {
      title: "FinGrid Expense API",
      thumbnail:
        "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200&q=80",
      snapshots: [
        "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200&q=80",
      ],
      description:
        "Prototype REST API for splitting team expenses, exporting monthly CSV statements, and tracking recurring SaaS subscriptions.",
      skills: ["Python", "FastAPI", "MongoDB", "JWT"],
      developedBy: "FinGrid Contributors",
      postById: String(dev1._id),
      liveLink: "https://fastapi.tiangolo.com",
      repoLink: "https://github.com/fastapi/fastapi",
      isPrivate: false,
      ratingValues: [
        { userId: String(admin._id), value: 2 },
        { userId: String(dev2._id), value: 1 },
      ],
    },
    {
      title: "Stealth Vault Engine",
      thumbnail:
        "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80",
      snapshots: [
        "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80",
      ],
      description:
        "Private internal secrets management console with encrypted rotation policies and audit log streaming. Hidden from the public feed.",
      skills: ["Go", "Next.js", "Ed25519", "Docker"],
      developedBy: "Aria Vance",
      postById: String(admin._id),
      liveLink: null,
      repoLink: "https://github.com/vercel/next.js",
      isPrivate: true,
      ratingValues: [{ userId: String(admin._id), value: 5 }],
    },
  ];

  for (const proj of seedProjects) {
    const existing = await Project.findOne({ title: proj.title });
    const avg =
      proj.ratingValues.length > 0
        ? Number(
            (
              proj.ratingValues.reduce((sum, r) => sum + r.value, 0) /
              proj.ratingValues.length
            ).toFixed(1)
          )
        : 0;

    const doc =
      existing ||
      (await Project.create({
        title: proj.title,
        thumbnail: proj.thumbnail,
        snapshots: proj.snapshots,
        description: proj.description,
        skills: proj.skills,
        developedBy: proj.developedBy,
        postById: proj.postById,
        liveLink: proj.liveLink,
        repoLink: proj.repoLink,
        rating: avg,
        ratingCount: proj.ratingValues.length,
        isPrivate: proj.isPrivate,
      }));

    for (const rv of proj.ratingValues) {
      await ProjectRating.updateOne(
        { projectId: doc._id, userId: rv.userId },
        { $set: { value: rv.value } },
        { upsert: true }
      );
    }
  }

  console.log("MongoDB seed completed successfully!");
  console.log("Demo Admin: admin@vaultforge.dev / AdminPassword123! (Answer: typescript)");
  console.log("Demo User:  liam@vaultforge.dev / Password123! (Answer: seattle)");
  console.log("Demo User:  maya@vaultforge.dev / Password123! (Answer: milo)");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
