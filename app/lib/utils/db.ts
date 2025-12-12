import mongoose from "mongoose";

/**
 * Global connection cache to prevent multiple connections
 */
let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

/**
 * Connects to MongoDB using Mongoose
 * Uses global connection caching to prevent multiple connections
 * @returns Promise<mongoose.Connection>
 */
export async function connectDB(): Promise<any> {
  const MONGODB_URI = process.env.MONGODB_URI;

  if (!MONGODB_URI) {
    throw new Error("===> MONGODB_URI environment variable is not defined");
  }

  if (cached.conn) {
    console.log("===> Using cached MongoDB connection");
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    cached.promise = mongoose
      .connect(MONGODB_URI, opts)
      .then((mongooseInstance: any) => {
        console.log("===> MongoDB connected successfully");
        return mongooseInstance;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    console.error("===> MongoDB connection error:", e);
    throw e;
  }

  return cached.conn;
}

declare global {
  var mongoose: {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
  };
}
