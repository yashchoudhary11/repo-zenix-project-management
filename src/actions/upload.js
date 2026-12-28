"use server";

import { getCurrentUser } from "@/lib/session";
import { isCloudinaryConfigured, uploadImageToCloudinary } from "@/lib/cloudinary";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE_BYTES } from "@/lib/constants";

export async function uploadImageAction(formData) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Please sign in to upload images." };
  }

  if (!isCloudinaryConfigured()) {
    return {
      cloudinaryMissing: true,
      error:
        "Cloudinary credentials are not configured in .env yet. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET — or paste a direct image URL instead.",
    };
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return { error: "No image file provided." };
  }

  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return { error: "Only JPG, PNG, WebP, or GIF images are allowed." };
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return { error: "Image must be 5 MB or smaller." };
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const uploaded = await uploadImageToCloudinary(buffer, "vaultforge-projects");
    return { url: uploaded.url, publicId: uploaded.publicId };
  } catch (err) {
    console.error("Cloudinary upload error:", err);
    return {
      error: "Image upload to Cloudinary failed. Check your credentials and try again.",
    };
  }
}
