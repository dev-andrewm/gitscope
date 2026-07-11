import { promises as fs } from "node:fs";
import path from "node:path";
import { isDatabaseConfigured } from "../server/lib/config.js";
import { query, withTransaction } from "../server/lib/db.js";

if (!isDatabaseConfigured()) {
  throw new Error("DATABASE_URL is not configured");
}

const schemaPath = path.resolve("db/schema.sql");
const migrationsPath = path.resolve("db/migrations");

if (!(await tableExists("repositories"))) {
  const sql = await fs.readFile(schemaPath, "utf-8");
  await query(sql);
  console.log("Base database schema applied successfully.");
} else {
  console.log("Base database schema already exists. Skipping schema.sql.");
}

await ensureSchemaMigrationsTable();
await applyPendingMigrations();
console.log("Database migrations applied successfully.");

async function tableExists(tableName) {
  const result = await query(
    `
      select exists (
        select 1
        from information_schema.tables
        where table_schema = 'public'
          and table_name = $1
      ) as exists
    `,
    [tableName]
  );

  return Boolean(result.rows[0]?.exists);
}

async function ensureSchemaMigrationsTable() {
  await query(`
    create table if not exists schema_migrations (
      id text primary key,
      applied_at timestamptz not null default now()
    )
  `);
}

async function applyPendingMigrations() {
  const migrations = await listMigrationFiles();

  for (const migration of migrations) {
    const applied = await migrationWasApplied(migration);

    if (applied) {
      continue;
    }

    const sql = await fs.readFile(path.join(migrationsPath, migration), "utf-8");

    await withTransaction(async (client) => {
      await client.query(sql);
      await client.query(
        "insert into schema_migrations (id) values ($1) on conflict (id) do nothing",
        [migration]
      );
    });

    console.log(`Applied migration ${migration}.`);
  }
}

async function listMigrationFiles() {
  try {
    const files = await fs.readdir(migrationsPath);
    return files.filter((file) => file.endsWith(".sql")).sort();
  } catch (error) {
    if (error.code === "ENOENT") {
      return [];
    }

    throw error;
  }
}

async function migrationWasApplied(migration) {
  const result = await query(
    "select 1 from schema_migrations where id = $1 limit 1",
    [migration]
  );

  return Boolean(result.rows[0]);
}
