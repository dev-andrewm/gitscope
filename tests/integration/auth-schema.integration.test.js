import { afterEach, expect, test } from "vitest";
import { createTestPool } from "../helpers/test-db.js";

let pool;

afterEach(async () => {
  await pool?.end();
  pool = null;
});

test("database schema includes auth user, login code, and session structures", async () => {
  pool = await createTestPool();

  await expectColumn("users", "email_verified_at");
  await expectColumn("users", "last_login_at");
  await expectColumn("users", "updated_at");

  await expectTable("auth_login_codes");
  await expectColumn("auth_login_codes", "email");
  await expectColumn("auth_login_codes", "code_hash");
  await expectColumn("auth_login_codes", "expires_at");
  await expectColumn("auth_login_codes", "consumed_at");
  await expectColumn("auth_login_codes", "attempts");

  await expectTable("auth_sessions");
  await expectColumn("auth_sessions", "user_id");
  await expectColumn("auth_sessions", "token_hash");
  await expectColumn("auth_sessions", "csrf_token_hash");
  await expectColumn("auth_sessions", "expires_at");
  await expectColumn("auth_sessions", "revoked_at");

  await expectTable("api_usage_daily");
  await expectColumn("api_usage_daily", "user_id");
  await expectColumn("api_usage_daily", "usage_date");
  await expectColumn("api_usage_daily", "request_count");
});

async function expectTable(tableName) {
  const result = await pool.query(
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

  expect(result.rows[0].exists).toBe(true);
}

async function expectColumn(tableName, columnName) {
  const result = await pool.query(
    `
      select exists (
        select 1
        from information_schema.columns
        where table_schema = 'public'
          and table_name = $1
          and column_name = $2
      ) as exists
    `,
    [tableName, columnName]
  );

  expect(result.rows[0].exists).toBe(true);
}
