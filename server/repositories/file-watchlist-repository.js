import { promises as fs } from "node:fs";
import path from "node:path";
import { WatchlistStoreSchema } from "../schemas/watchlist-store-schema.js";

const DATA_FILE = path.resolve("server/data/watchlist.json");

async function readStore() {
  const raw = await fs.readFile(DATA_FILE, "utf-8");
  return WatchlistStoreSchema.parse(JSON.parse(raw));
}

async function writeStore(store) {
  const validatedStore = WatchlistStoreSchema.parse(store);
  await fs.writeFile(DATA_FILE, JSON.stringify(validatedStore, null, 2) + "\n", "utf-8");
}

export async function getWatchlist(userId) {
  const store = await readStore();
  return new Set(store[userId] || []);
}

export async function addToWatchlist(projectId, userId) {
  const store = await readStore();
  const current = new Set(store[userId] || []);
  current.add(projectId);
  store[userId] = [...current];
  await writeStore(store);
  return new Set(store[userId]);
}

export async function removeFromWatchlist(projectId, userId) {
  const store = await readStore();
  const current = new Set(store[userId] || []);
  current.delete(projectId);
  store[userId] = [...current];
  await writeStore(store);
  return new Set(store[userId]);
}
