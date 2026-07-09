import { promises as fs } from "node:fs";
import path from "node:path";
import { newDb } from "pg-mem";

function sanitizeSchema(sql) {
  return sql
    .replace(/create index repositories_topics_gin_idx[\s\S]*?;\n/g, "")
    .replace(/create unique index repository_readmes_current_idx[\s\S]*?;\n/g, "");
}

export async function createTestPool() {
  const db = newDb();
  const { Pool } = db.adapters.createPg();
  const pool = new Pool();

  const schemaPath = path.resolve("db/schema.sql");
  const schemaSql = await fs.readFile(schemaPath, "utf-8");
  await pool.query(sanitizeSchema(schemaSql));

  return pool;
}
