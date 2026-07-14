import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { createTestPool } from "../helpers/test-db.js";

let pool;
let dbModule;

describe("data retention", () => {
  beforeEach(async () => {
    vi.resetModules();
    process.env.DATABASE_URL = "postgres://test:test@localhost:5432/gitscope_test";
    pool = await createTestPool();
    dbModule = await import("../../server/lib/db.js");
    dbModule.setPoolForTesting(pool);

    const user = await pool.query(
      "insert into users (email) values ($1) returning id",
      ["user@example.com"]
    );
    const userId = user.rows[0].id;
    await pool.query(
      `
        insert into auth_login_codes (email, code_hash, expires_at)
        values ($1, 'old', '2026-06-01T00:00:00Z'),
               ($1, 'recent', '2026-07-13T00:00:00Z')
      `,
      ["user@example.com"]
    );
    await pool.query(
      `
        insert into auth_sessions (user_id, token_hash, expires_at)
        values ($1, 'old', '2026-05-01T00:00:00Z'),
               ($1, 'active', '2026-08-01T00:00:00Z')
      `,
      [userId]
    );
    await pool.query(
      `
        insert into api_usage_daily (user_id, usage_date, request_count)
        values ($1, '2026-01-01', 4), ($1, '2026-07-13', 2)
      `,
      [userId]
    );
  });

  afterEach(async () => {
    dbModule?.clearPoolForTesting();
    await pool?.end();
    delete process.env.DATABASE_URL;
  });

  test("purges expired records while preserving active data", async () => {
    const { runDataRetention } = await import(
      "../../server/services/data-retention-service.js"
    );

    const result = await runDataRetention({
      now: () => new Date("2026-07-14T12:00:00Z"),
      loginCodeDays: 7,
      sessionDays: 30,
      usageDays: 90,
    });

    expect(result).toEqual({ loginCodes: 1, sessions: 1, usageDays: 1 });
    await expect(countRows("auth_login_codes")).resolves.toBe(1);
    await expect(countRows("auth_sessions")).resolves.toBe(1);
    await expect(countRows("api_usage_daily")).resolves.toBe(1);
  });
});

async function countRows(table) {
  const result = await pool.query(`select count(*)::int as total from ${table}`);
  return result.rows[0].total;
}
