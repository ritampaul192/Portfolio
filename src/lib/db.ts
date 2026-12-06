import dns from "node:dns";
import mongoose from "mongoose";

// Fix local ISP DNS SRV lookup blocks for mongodb+srv:// (wrapped safely for serverless/edge)
try {
  dns.setServers(["1.1.1.1", "8.8.8.8"]);
} catch {
  // Ignore if running in an environment that restricts custom DNS servers
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache ?? { conn: null, promise: null };
global.mongooseCache = cached;

export async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("Please define the MONGODB_URI environment variable in .env.local");
  }

  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose.connect(uri, { bufferCommands: false });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}