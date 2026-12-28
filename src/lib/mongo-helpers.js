import mongoose from "mongoose";

export function userIdMatchFilter(id) {
  const str = String(id);
  if (mongoose.Types.ObjectId.isValid(str)) {
    return { $in: [str, new mongoose.Types.ObjectId(str)] };
  }
  return str;
}

export function findUserByIdQuery(id) {
  const str = String(id);
  if (mongoose.Types.ObjectId.isValid(str)) {
    return { $or: [{ _id: new mongoose.Types.ObjectId(str) }, { _id: str }, { id: str }] };
  }
  return { $or: [{ _id: str }, { id: str }] };
}

export function getDocId(doc) {
  if (!doc) return "";
  if (doc.id && typeof doc.id === "string") return doc.id;
  if (doc._id) return String(doc._id);
  return "";
}
