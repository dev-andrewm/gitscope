import { Pool } from "pg";
import { DATABASE_URL, isDatabaseConfigured } from "./config.js";

let pool = null;
let testPool = null;

function createPool() {
  return new Pool({
    connectionString: DATABASE_URL,
    ssl:
      DATABASE_URL.includes("sslmode=require") || DATABASE_URL.includes("render.com")
        ? { rejectUnauthorized: false }
        : undefined,
  });
}

export function getPool() {
  if (testPool) {
    return testPool;
  }

  if (!isDatabaseConfigured()) {
    throw new Error("DATABASE_URL is not configured");
  }

  if (!pool) {
    pool = createPool();
  }

  return pool;
}

export function setPoolForTesting(nextPool) {
  testPool = nextPool;
}

export function clearPoolForTesting() {
  testPool = null;
}

export async function query(text, params = []) {
  const db = getPool();
  return db.query(text, params);
}

export async function withClient(callback) {
  const client = await getPool().connect();
  try {
    return await callback(client);
  } finally {
    client.release();
  }
}

export async function withTransaction(callback) {
  return withClient(async (client) => {
    await client.query("begin");
    try {
      const result = await callback(client);
      await client.query("commit");
      return result;
    } catch (error) {
      await client.query("rollback");
      throw error;
    }
  });
}
