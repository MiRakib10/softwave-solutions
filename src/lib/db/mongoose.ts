import mongoose from "mongoose";

declare global {
  // eslint-disable-next-line no-var
  var __mongooseCache:
    | { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null }
    | undefined;
}

// Wraps `$`-operators found in regular query filters in `$eq`.
// Server-built filters using `$in`, `$gte`, `$lt`, `$exists`, etc. MUST use `mongoose.trusted(...)`.
mongoose.set("sanitizeFilter", true);
mongoose.set("strictQuery", true);

const cached = (globalThis.__mongooseCache ??= { conn: null, promise: null });

export async function connectDB(): Promise<typeof mongoose> {
  if (cached.conn) return cached.conn;
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI environment variable is not set");
  }
  cached.promise ??= mongoose.connect(uri, {
    maxPoolSize: 10,
    minPoolSize: 0,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 30000,
    bufferCommands: false,
    autoIndex: process.env.NODE_ENV !== "production",
  });
  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    throw err;
  }
  return cached.conn;
}

export function isDuplicateKeyError(err: unknown, keyName?: string): boolean {
  const e = err as { code?: number; keyPattern?: Record<string, unknown>; message?: string };
  if (e?.code !== 11000) return false;
  if (!keyName) return true;
  if (e.keyPattern && keyName in e.keyPattern) return true;
  return String(e.message ?? "").includes(keyName);
}
