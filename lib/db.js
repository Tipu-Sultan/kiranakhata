import mongoose from "mongoose";
const URI = process.env.MONGODB_URI;
if (!URI) throw new Error("Please define MONGODB_URI in .env.local");
let cache = global.mongoose;
if (!cache) cache = global.mongoose = { conn: null, promise: null };
export async function connectDB() {
  if (cache.conn) return cache.conn;
  if (!cache.promise) cache.promise = mongoose.connect(URI, { bufferCommands: false }).then(m => m);
  try { cache.conn = await cache.promise; } catch (e) { cache.promise = null; throw e; }
  return cache.conn;
}
