import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { createTestPool } from "../helpers/test-db.js";

describe("watchlist persistence", () => {
  beforeEach(() => {
    vi.resetModules();
    process.env.DATABASE_URL = "postgres://test:test@localhost:5432/gitscope_test";
  });

  afterEach(() => {
    delete process.env.DATABASE_URL;
  });

  test("persists add and remove operations in the PostgreSQL-backed watchlist repository", async () => {
    const pool = await createTestPool();
    const dbModule = await import("../../server/lib/db.js");
    dbModule.setPoolForTesting(pool);

    try {
      await pool.query(
        `
          insert into repositories (
            project_key,
            github_id,
            full_name,
            owner_login,
            repo_name,
            html_url
          ) values ($1, $2, $3, $4, $5, $6)
        `,
        [
          "openhands-openhands",
          771302083,
          "OpenHands/OpenHands",
          "OpenHands",
          "OpenHands",
          "https://github.com/OpenHands/OpenHands",
        ]
      );

      const watchlistService = await import("../../server/services/watchlist-service.js");

      const created = await watchlistService.addWatchlistItem(
        "openhands-openhands",
        "demo@gitscope.local"
      );
      expect(created.project_ids).toEqual(["openhands-openhands"]);

      const stored = await watchlistService.getWatchlist("demo@gitscope.local");
      expect(stored.project_ids).toEqual(["openhands-openhands"]);

      const removed = await watchlistService.removeWatchlistItem(
        "openhands-openhands",
        "demo@gitscope.local"
      );
      expect(removed.project_ids).toEqual([]);

      const count = await pool.query("select count(*)::int as total from watchlist_items");
      expect(count.rows[0].total).toBe(0);
    } finally {
      dbModule.clearPoolForTesting();
      await pool.end();
    }
  });

  test("keeps watchlists isolated by authenticated email", async () => {
    const pool = await createTestPool();
    const dbModule = await import("../../server/lib/db.js");
    dbModule.setPoolForTesting(pool);

    try {
      await pool.query(
        `
          insert into repositories (
            project_key,
            github_id,
            full_name,
            owner_login,
            repo_name,
            html_url
          ) values
            ($1, $2, $3, $4, $5, $6),
            ($7, $8, $9, $10, $11, $12)
        `,
        [
          "openhands-openhands",
          771302083,
          "OpenHands/OpenHands",
          "OpenHands",
          "OpenHands",
          "https://github.com/OpenHands/OpenHands",
          "danny-avila-librechat",
          600596928,
          "danny-avila/LibreChat",
          "danny-avila",
          "LibreChat",
          "https://github.com/danny-avila/LibreChat",
        ]
      );

      const watchlistService = await import("../../server/services/watchlist-service.js");

      await watchlistService.addWatchlistItem("openhands-openhands", "a@example.com");
      await watchlistService.addWatchlistItem("danny-avila-librechat", "b@example.com");

      await expect(watchlistService.getWatchlist("a@example.com")).resolves.toEqual({
        user_id: "a@example.com",
        project_ids: ["openhands-openhands"],
      });
      await expect(watchlistService.getWatchlist("b@example.com")).resolves.toEqual({
        user_id: "b@example.com",
        project_ids: ["danny-avila-librechat"],
      });
    } finally {
      dbModule.clearPoolForTesting();
      await pool.end();
    }
  });
});
