import mongoose from "mongoose";

const URI = process.env.MONGODB_URI ?? "";

if (!URI) {
  console.warn("[MongoDB] MONGODB_URI not set — using localhost fallback");
}

// Prevent multiple connections in Next.js hot reload
declare global {
  // eslint-disable-next-line no-var
  var __mongoose: {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
  };
}

const g = global.__mongoose ?? { conn: null, promise: null };
global.__mongoose = g;

export async function connectMongo(): Promise<typeof mongoose> {
  if (g.conn) return g.conn;

  if (!g.promise) {
    g.promise = mongoose
      .connect(URI || "mongodb://localhost:27017/vedaai", {
        bufferCommands: false,
      })
      .then((m) => {
        console.log("[MongoDB] Connected");
        return m;
      });
  }

  g.conn = await g.promise;
  return g.conn;
}
