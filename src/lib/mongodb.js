import mongoose from "mongoose";

const cached = globalThis._mongooseCache ?? { conn: null, promise: null };
globalThis._mongooseCache = cached;

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "MONGODB_URI is not set. Add your MongoDB connection string to .env."
    );
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return {
      mongoose: cached.conn,
      client: mongoose.connection.getClient(),
      db: mongoose.connection.db,
    };
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
      })
      .then((m) => m);
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    throw err;
  }

  return {
    mongoose: cached.conn,
    client: mongoose.connection.getClient(),
    db: mongoose.connection.db,
  };
}
