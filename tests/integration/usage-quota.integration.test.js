import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { createTestPool } from "../helpers/test-db.js";

let pool;
let dbModule;

describe("persistent user quota", () => {
  beforeEach(async () => {
    vi.resetModules();
    process.env.DATABASE_URL = "postgres://test:test@localhost:5432/gitscope_test";
    pool = await createTestPool();
    dbModule = await import("../../server/lib/db.js");
    dbModule.setPoolForTesting(pool);
    await pool.query("insert into users (email) values ($1)", ["user@example.com"]);
  });

  afterEach(async () => {
    dbModule?.clearPoolForTesting();
    await pool?.end();
    delete process.env.DATABASE_URL;
    pool = null;
    dbModule = null;
  });

  test("persists usage and rejects requests above the daily limit", async () => {
    const quotaService = await import(
      "../../server/services/usage-quota-service.js"
    );
    const now = () => new Date("2026-07-14T12:00:00.000Z");

    await expect(
      quotaService.consumeDailyReadQuota("user@example.com", { limit: 2, now })
    ).resolves.toMatchObject({ allowed: true, count: 1, remaining: 1 });
    await expect(
      quotaService.consumeDailyReadQuota("user@example.com", { limit: 2, now })
    ).resolves.toMatchObject({ allowed: true, count: 2, remaining: 0 });
    await expect(
      quotaService.consumeDailyReadQuota("user@example.com", { limit: 2, now })
    ).resolves.toMatchObject({ allowed: false, count: 3, remaining: 0 });

    const result = await pool.query(
      "select request_count from api_usage_daily where usage_date = $1",
      ["2026-07-14"]
    );
    expect(result.rows[0].request_count).toBe(3);
  });

  test("starts a separate counter on the next UTC day", async () => {
    const quotaService = await import(
      "../../server/services/usage-quota-service.js"
    );

    await quotaService.consumeDailyReadQuota("user@example.com", {
      now: () => new Date("2026-07-14T23:59:59.000Z"),
    });
    const nextDay = await quotaService.consumeDailyReadQuota("user@example.com", {
      now: () => new Date("2026-07-15T00:00:00.000Z"),
    });

    expect(nextDay).toMatchObject({ allowed: true, count: 1 });
    await expect(
      pool.query("select count(*)::int as total from api_usage_daily")
    ).resolves.toMatchObject({ rows: [{ total: 2 }] });
  });
});
