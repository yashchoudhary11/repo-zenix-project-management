# VaultForge — Next.js Project Manager (JavaScript + MongoDB/Mongoose)

A responsive, dark-themed **Project Manager & Developer Showcase** built with **Next.js 16 (App Router, JavaScript/JSX)**, **Server Actions**, **MongoDB with Mongoose**, **Better Auth (JWT + Username + Google OAuth)**, **Cloudinary**, and a modern green-blue **glassmorphism** theme.

## Tech Stack

- **Framework**: Next.js 16 (App Router, Server Actions, pure JavaScript/JSX)
- **Database**: MongoDB with **Mongoose** (`src/lib/mongodb.js`, `src/models/`)
- **Auth**: Better Auth (`better-auth/adapters/mongodb`) with JWT (EdDSA/Ed25519), password hashing (`scrypt`), username plugin, Google OAuth, and security-question password recovery
- **Media Uploads**: Cloudinary (`src/lib/cloudinary.js`, `src/actions/upload.js`)
- **Validation**: Zod
- **Styling**: Tailwind CSS v4 with custom dark green-blue glassmorphism surfaces

## Mongoose Models (`src/models/`)

- `Project.js` — `title`, `thumbnail`, `snapshots` (array, max 3), `description`, `skills` (array), `developedBy`, `postById`, `liveLink`, `repoLink`, `rating` (0–5 average), `ratingCount`, `isPrivate` (boolean), timestamps
- `ProjectRating.js` — per-user 1–5 rating (`projectId`, `userId`, `value`, unique compound index)
- `User.js`, `Account.js`, `Session.js` — Mongoose models mapped directly to Better Auth's MongoDB collections (`user`, `account`, `session`) with `strict: false` so Better Auth manages internal fields cleanly without schema conflicts.

## Features

- **Public Feed (`/`)** — shows only `isPrivate: false` projects with title search, skill pills, sort (`Newest` / `Top Rated`), and colorized ratings (**Green** 4.0–5.0, **Yellow** 2.5–3.9, **Orange** 1.0–2.4).
- **Project Detail (`/projects/[id]`)** — cover banner, full description, skill tiles, 3-snapshot lightbox gallery, live & GitHub buttons, interactive 1–5 star rating, and owner/admin controls.
- **User Vault (`/my-projects`, `/projects/new`, `/projects/[id]/edit`)** — create/update/delete only your own projects, toggle `isPrivate` (private projects appear only on `/my-projects` and `/admin`), configure security question, and copy signed JWT token.
- **Admin Dashboard (`/admin`)** — stats, delete or toggle `isPrivate` on any user's project, and delete any user (cascades their projects, ratings, accounts, and sessions; protects self).
- **Auth (`/login`, `/register`, `/forgot-password`)** — username + email + password registration with security question, email/password login, Google OAuth, security-question forgot password (no OTP), and logout.

## Quick Start

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure `.env`** (see `.env.example`):
   ```env
   MONGODB_URI="mongodb://127.0.0.1:27017/vaultforge"

   BETTER_AUTH_SECRET="your-random-secret-key"
   BETTER_AUTH_URL="http://localhost:3000"
   NEXT_PUBLIC_BETTER_AUTH_URL="http://localhost:3000"

   # Optional: Google OAuth
   GOOGLE_CLIENT_ID=""
   GOOGLE_CLIENT_SECRET=""

   # Optional: Cloudinary photo uploads
   CLOUDINARY_CLOUD_NAME=""
   CLOUDINARY_API_KEY=""
   CLOUDINARY_API_SECRET=""
   ```

3. **Seed MongoDB** (make sure MongoDB is running locally or use a MongoDB Atlas URI):
   ```bash
   node scripts/seed.mjs
   ```

4. **Run the development server**:
   ```bash
   npm run dev
   ```

## Seeded Demo Accounts

| Role | Email | Password | Security Answer |
| --- | --- | --- | --- |
| **ADMIN** | `admin@vaultforge.dev` | `AdminPassword123!` | `typescript` |
| **USER** | `liam@vaultforge.dev` | `Password123!` | `seattle` |
| **USER** | `maya@vaultforge.dev` | `Password123!` | `milo` |
