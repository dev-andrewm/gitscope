import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { createTestPool } from "../helpers/test-db.js";

let pool;
let dbModule;

describe("auth service", () => {
  beforeEach(async () => {
    vi.resetModules();
    process.env.DATABASE_URL = "postgres://test:test@localhost:5432/gitscope_test";
    pool = await createTestPool();
    dbModule = await import("../../server/lib/db.js");
    dbModule.setPoolForTesting(pool);
  });

  afterEach(async () => {
    dbModule?.clearPoolForTesting();
    await pool?.end();
    delete process.env.DATABASE_URL;
    pool = null;
    dbModule = null;
  });

  test("creates a login code, verifies it, and resolves the session", async () => {
    const authService = await import("../../server/services/auth-service.js");

    await authService.requestLoginCode(" User@Example.com ", {}, { code: "123456" });
    const verified = await authService.verifyLoginCode(
      "user@example.com",
      "123456",
      {},
      { sessionToken: "session-token" }
    );

    expect(verified.authenticated).toBe(true);
    expect(verified.user.email).toBe("user@example.com");
    expect(verified.token).toBe("session-token");

    const session = await authService.getSession("session-token");
    expect(session).toMatchObject({
      authenticated: true,
      user: {
        email: "user@example.com",
      },
    });
  });

  test("rejects an invalid code and keeps the session unauthenticated", async () => {
    const authService = await import("../../server/services/auth-service.js");

    await authService.requestLoginCode("user@example.com", {}, { code: "123456" });

    await expect(
      authService.verifyLoginCode("user@example.com", "999999")
    ).rejects.toMatchObject({
      code: "INVALID_CODE",
    });

    const session = await authService.getSession("");
    expect(session).toEqual({
      authenticated: false,
      user: null,
    });
  });

  test("rejects an expired login code", async () => {
    const authService = await import("../../server/services/auth-service.js");
    const requestedAt = Date.parse("2026-07-13T12:00:00.000Z");

    await authService.requestLoginCode(
      "user@example.com",
      {},
      { code: "123456", now: () => requestedAt }
    );

    await expect(
      authService.verifyLoginCode(
        "user@example.com",
        "123456",
        {},
        { now: () => requestedAt + 11 * 60 * 1000 }
      )
    ).rejects.toMatchObject({ code: "EXPIRED_CODE" });
  });

  test("does not allow a consumed login code to be reused", async () => {
    const authService = await import("../../server/services/auth-service.js");

    await authService.requestLoginCode("user@example.com", {}, { code: "123456" });
    await authService.verifyLoginCode(
      "user@example.com",
      "123456",
      {},
      { sessionToken: "first-session" }
    );

    await expect(
      authService.verifyLoginCode("user@example.com", "123456")
    ).rejects.toMatchObject({ code: "INVALID_CODE" });
  });

  test("rejects an expired session", async () => {
    const authService = await import("../../server/services/auth-service.js");
    const createdAt = Date.parse("2026-07-13T12:00:00.000Z");

    await authService.requestLoginCode(
      "user@example.com",
      {},
      { code: "123456", now: () => createdAt }
    );
    await authService.verifyLoginCode(
      "user@example.com",
      "123456",
      {},
      { sessionToken: "expired-session", now: () => createdAt }
    );

    await expect(
      authService.getSession("expired-session", {
        now: () => createdAt + 8 * 24 * 60 * 60 * 1000,
      })
    ).resolves.toEqual({
      authenticated: false,
      user: null,
    });
  });

  test("revokes a session on logout", async () => {
    const authService = await import("../../server/services/auth-service.js");

    await authService.requestLoginCode("user@example.com", {}, { code: "123456" });
    await authService.verifyLoginCode(
      "user@example.com",
      "123456",
      {},
      { sessionToken: "session-token" }
    );

    await authService.logout("session-token");

    await expect(authService.getSession("session-token")).resolves.toEqual({
      authenticated: false,
      user: null,
    });
  });

  test("deletes the authenticated user and cascades session data", async () => {
    const authService = await import("../../server/services/auth-service.js");

    await authService.requestLoginCode("user@example.com", {}, { code: "123456" });
    await authService.verifyLoginCode(
      "user@example.com",
      "123456",
      {},
      { sessionToken: "session-token" }
    );

    await expect(
      authService.deleteAccount("user@example.com", "wrong@example.com")
    ).rejects.toMatchObject({ code: "ACCOUNT_CONFIRMATION_REQUIRED" });
    await expect(
      authService.deleteAccount("user@example.com", "USER@EXAMPLE.COM")
    ).resolves.toBe(true);

    await expect(pool.query("select count(*)::int as total from users")).resolves
      .toMatchObject({ rows: [{ total: 0 }] });
    await expect(
      pool.query("select count(*)::int as total from auth_sessions")
    ).resolves.toMatchObject({ rows: [{ total: 0 }] });
  });
});
