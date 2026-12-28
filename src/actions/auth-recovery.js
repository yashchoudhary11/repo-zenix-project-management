"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";
import { hashPassword, verifyPassword } from "better-auth/crypto";
import { z } from "zod";
import { getAuth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/session";
import { findUserByIdQuery, userIdMatchFilter } from "@/lib/mongo-helpers";
import {
  normalizeSecurityAnswer,
  resetPasswordWithQuestionSchema,
  securityQuestionSetupSchema,
} from "@/lib/validation";
import { User } from "@/models/User";
import { Account } from "@/models/Account";
import { Session } from "@/models/Session";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Full name must be at least 2 characters").max(80),
  username: z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters")
    .max(30, "Username must be under 30 characters")
    .regex(
      /^[a-zA-Z0-9_.-]+$/,
      "Username can only contain letters, numbers, _, ., and -"
    ),
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
  securityQuestion: z.string().trim().min(5, "Select a security question").max(200),
  securityAnswer: z.string().trim().min(2, "Answer must be at least 2 characters").max(120),
});

export async function registerUserAction(input) {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid registration details.",
    };
  }

  await connectDB();
  const normalizedEmail = parsed.data.email.toLowerCase();
  const normalizedUsername = parsed.data.username.toLowerCase();

  const [existingEmail, existingUsername] = await Promise.all([
    User.findOne({ email: normalizedEmail }).lean(),
    User.findOne({ username: normalizedUsername }).lean(),
  ]);

  if (existingEmail) {
    return { success: false, error: "An account with this email already exists." };
  }
  if (existingUsername) {
    return { success: false, error: "This username is already taken." };
  }

  try {
    const auth = await getAuth();
    const hdrs = await headers();
    const res = await auth.api.signUpEmail({
      headers: hdrs,
      body: {
        name: parsed.data.name,
        email: normalizedEmail,
        password: parsed.data.password,
        username: normalizedUsername,
      },
    });

    if (!res?.user?.id) {
      return { success: false, error: "Could not create account. Please try again." };
    }

    const answerHash = await hashPassword(
      normalizeSecurityAnswer(parsed.data.securityAnswer)
    );

    await User.updateOne(findUserByIdQuery(res.user.id), {
      $set: {
        securityQuestion: parsed.data.securityQuestion,
        securityAnswerHash: answerHash,
        displayUsername: parsed.data.username,
        role: "USER",
      },
    });

    revalidatePath("/");
    return { success: true };
  } catch (err) {
    console.error("Registration error:", err);
    return {
      success: false,
      error: err?.message ?? "Failed to register account.",
    };
  }
}

export async function saveSecurityQuestionAction(input) {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, error: "Please sign in first." };
  }

  const parsed = securityQuestionSetupSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error:
        parsed.error.issues[0]?.message ?? "Invalid security question or answer.",
    };
  }

  await connectDB();
  const answerHash = await hashPassword(
    normalizeSecurityAnswer(parsed.data.securityAnswer)
  );

  await User.updateOne(findUserByIdQuery(user.id), {
    $set: {
      securityQuestion: parsed.data.securityQuestion,
      securityAnswerHash: answerHash,
    },
  });

  revalidatePath("/my-projects");
  return { success: true };
}

export async function getSecurityQuestionByEmailAction(email) {
  const trimmed = String(email ?? "").trim().toLowerCase();
  if (!trimmed || !trimmed.includes("@")) {
    return { success: false, error: "Enter a valid email address." };
  }

  await connectDB();
  const user = await User.findOne({ email: trimmed }).lean();

  if (!user) {
    return {
      success: false,
      error: "No account found with that email address.",
    };
  }

  if (!user.securityQuestion || !user.securityAnswerHash) {
    return {
      success: false,
      error:
        "This account does not have a security question configured (for example, Google-only sign-in). Sign in with Google and set a security question in your profile.",
    };
  }

  return { success: true, question: user.securityQuestion };
}

export async function resetPasswordWithSecurityQuestionAction(input) {
  const parsed = resetPasswordWithQuestionSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input.",
    };
  }

  await connectDB();
  const email = parsed.data.email.toLowerCase();
  const user = await User.findOne({ email }).lean();

  if (!user || !user.securityQuestion || !user.securityAnswerHash) {
    return {
      success: false,
      error: "Unable to verify security question for this account.",
    };
  }

  const isAnswerValid = await verifyPassword({
    password: normalizeSecurityAnswer(parsed.data.securityAnswer),
    hash: user.securityAnswerHash,
  });

  if (!isAnswerValid) {
    return {
      success: false,
      error: "Incorrect security answer. Please try again.",
    };
  }

  const newPasswordHash = await hashPassword(parsed.data.newPassword);
  const uidStr = user.id ? String(user.id) : String(user._id);
  const uidFilter = userIdMatchFilter(uidStr);

  const existingCredential = await Account.findOne({
    userId: uidFilter,
    providerId: "credential",
  }).lean();

  if (existingCredential) {
    await Account.updateOne(
      { _id: existingCredential._id },
      { $set: { password: newPasswordHash, updatedAt: new Date() } }
    );
  } else {
    const rawUserId = mongoose.Types.ObjectId.isValid(uidStr)
      ? new mongoose.Types.ObjectId(uidStr)
      : uidStr;
    await Account.create({
      accountId: uidStr,
      providerId: "credential",
      userId: rawUserId,
      password: newPasswordHash,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  // Revoke existing sessions after password reset
  await Session.deleteMany({ userId: uidFilter });

  return { success: true };
}
