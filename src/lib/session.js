import { headers } from "next/headers";
import { getAuth } from "./auth";
import { connectDB } from "./mongodb";
import { User } from "@/models/User";
import { findUserByIdQuery, getDocId } from "./mongo-helpers";

export async function getCurrentUser() {
  try {
    const auth = await getAuth();
    const hdrs = await headers();
    const session = await auth.api.getSession({ headers: hdrs });
    if (!session?.user?.id) {
      return null;
    }

    await connectDB();
    const dbUser = await User.findOne(findUserByIdQuery(session.user.id)).lean();
    if (!dbUser) {
      return null;
    }

    return {
      id: getDocId(dbUser),
      name: dbUser.name ?? "User",
      email: dbUser.email ?? "",
      username: dbUser.username ?? null,
      image: dbUser.image ?? null,
      role: dbUser.role === "ADMIN" ? "ADMIN" : "USER",
      hasSecurityQuestion: Boolean(
        dbUser.securityQuestion && dbUser.securityAnswerHash
      ),
      securityQuestion: dbUser.securityQuestion ?? null,
    };
  } catch (err) {
    // Allow public pages to degrade gracefully if MongoDB isn't running yet
    console.error("getCurrentUser error:", err?.message ?? err);
    return null;
  }
}
