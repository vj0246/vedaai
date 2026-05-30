/**
 * MongoDB-based cache — replaces Redis entirely.
 * Uses a TTL index so MongoDB auto-expires old entries.
 * No extra service, no extra API key — same Atlas DB.
 */
import mongoose, { Schema, Model } from "mongoose";
import { connectMongo } from "./mongodb";

interface ICacheDoc {
  key:       string;
  data:      unknown;
  expiresAt: Date;
}

const CacheSchema = new Schema<ICacheDoc>({
  key:       { type: String, required: true, unique: true, index: true },
  data:      { type: Schema.Types.Mixed, required: true },
  expiresAt: { type: Date, required: true },
});

// MongoDB auto-deletes documents once expiresAt has passed
CacheSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const CacheModel: Model<ICacheDoc> =
  mongoose.models.Cache ??
  mongoose.model<ICacheDoc>("Cache", CacheSchema);

export async function getCached<T>(key: string): Promise<T | null> {
  try {
    await connectMongo();
    const doc = await CacheModel.findOne({ key, expiresAt: { $gt: new Date() } }).lean();
    return doc ? (doc.data as T) : null;
  } catch (e) {
    console.error("[Cache] get error:", e);
    return null;
  }
}

export async function setCache(
  key: string,
  data: unknown,
  ttlSeconds = 86400
): Promise<void> {
  try {
    await connectMongo();
    const expiresAt = new Date(Date.now() + ttlSeconds * 1000);
    await CacheModel.findOneAndUpdate(
      { key },
      { key, data, expiresAt },
      { upsert: true, new: true }
    );
  } catch (e) {
    console.error("[Cache] set error:", e);
  }
}

export function buildCacheKey(input: {
  subject:       string;
  className:     string;
  questionTypes: { type: string; count: number; marks: number }[];
  extra?:        string;
  fileHash?:     string;
}): string {
  const str = JSON.stringify(input);
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  }
  return `paper:${Math.abs(h).toString(36)}`;
}
