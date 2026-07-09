import { promises as fs } from "node:fs";
import path from "node:path";
import { isDatabaseConfigured } from "../server/lib/config.js";
import { query } from "../server/lib/db.js";

if (!isDatabaseConfigured()) {
  throw new Error("DATABASE_URL is not configured");
}

const schemaPath = path.resolve("db/schema.sql");
const sql = await fs.readFile(schemaPath, "utf-8");

await query(sql);
console.log("Database schema applied successfully.");
