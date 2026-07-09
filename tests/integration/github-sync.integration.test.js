import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import repositoryFixture from "../../src/mocks/github/repository.json" with { type: "json" };
import searchFixture from "../../src/mocks/github/search-repositories.json" with { type: "json" };
import { createTestPool } from "../helpers/test-db.js";

const server = setupServer(
  http.get("https://api.github.com/search/repositories", () => HttpResponse.json(searchFixture)),
  http.get("https://api.github.com/repos/OpenHands/OpenHands", () =>
    HttpResponse.json(repositoryFixture)
  ),
  http.get("https://api.github.com/repos/OpenHands/OpenHands/readme", () =>
    new HttpResponse("# OpenHands\n\nOpenHands: AI-Driven Development", { status: 200 })
  )
);

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("GitHub sync integration", () => {
  beforeEach(() => {
    vi.resetModules();
    process.env.GITHUB_TOKEN = "test-token";
    process.env.DATABASE_URL = "postgres://test:test@localhost:5432/gitscope_test";
    process.env.GITHUB_RETRY_BASE_DELAY_MS = "1";
    process.env.GITHUB_MAX_RETRY_ATTEMPTS = "2";
  });

  test("is idempotent when the same mocked GitHub payload is synced twice", async () => {
    const pool = await createTestPool();
    const dbModule = await import("../../server/lib/db.js");
    dbModule.setPoolForTesting(pool);

    try {
      const { runGitHubSync } = await import("../../scripts/lib/github-sync-service.js");

      const options = {
        queries: ["topic:ai"],
        pageCount: 1,
        perPage: 10,
        includeReadme: true,
        delayMs: 0,
        dryRun: false,
      };

      await runGitHubSync(options);
      await runGitHubSync(options);

      const repositories = await pool.query("select count(*)::int as total from repositories");
      const snapshots = await pool.query("select count(*)::int as total from repository_snapshots");
      const readmes = await pool.query(
        "select count(*)::int as total from repository_readmes where is_current = true"
      );
      const classifications = await pool.query(
        "select count(*)::int as total from repository_classifications"
      );
      const scores = await pool.query("select count(*)::int as total from repository_scores");

      expect(repositories.rows[0].total).toBe(1);
      expect(snapshots.rows[0].total).toBe(1);
      expect(readmes.rows[0].total).toBe(1);
      expect(classifications.rows[0].total).toBe(1);
      expect(scores.rows[0].total).toBe(1);
    } finally {
      dbModule.clearPoolForTesting();
      await pool.end();
    }
  });

  test("supports dry-run mode without persisting records", async () => {
    const pool = await createTestPool();
    const dbModule = await import("../../server/lib/db.js");
    dbModule.setPoolForTesting(pool);

    try {
      const { runGitHubSync } = await import("../../scripts/lib/github-sync-service.js");

      await runGitHubSync({
        queries: ["topic:ai"],
        pageCount: 1,
        perPage: 10,
        includeReadme: true,
        delayMs: 0,
        dryRun: true,
      });

      const repositories = await pool.query("select count(*)::int as total from repositories");
      expect(repositories.rows[0].total).toBe(0);
    } finally {
      dbModule.clearPoolForTesting();
      await pool.end();
    }
  });

  test("keeps stale database data available when GitHub sync fails after retries", async () => {
    const pool = await createTestPool();
    const dbModule = await import("../../server/lib/db.js");
    dbModule.setPoolForTesting(pool);

    try {
      const githubClientModule = await import("../../server/lib/github-client.js");
      githubClientModule.resetGitHubClientStateForTesting();

      const { runGitHubSync } = await import("../../scripts/lib/github-sync-service.js");

      await runGitHubSync({
        queries: ["topic:ai"],
        pageCount: 1,
        perPage: 10,
        includeReadme: true,
        delayMs: 0,
        dryRun: false,
      });

      server.use(
        http.get("https://api.github.com/search/repositories", () =>
          new HttpResponse(JSON.stringify({ message: "rate limited" }), {
            status: 403,
            headers: {
              "x-ratelimit-remaining": "0",
            },
          })
        )
      );

      const result = await runGitHubSync({
        queries: ["topic:ai"],
        pageCount: 1,
        perPage: 10,
        includeReadme: true,
        delayMs: 0,
        dryRun: false,
      });

      const repositories = await pool.query("select count(*)::int as total from repositories");
      const { getFreshnessSummary } = await import("../../server/lib/collection-jobs.js");
      const freshness = await getFreshnessSummary();

      expect(result.status).toBe("failed");
      expect(result.errors).toHaveLength(1);
      expect(repositories.rows[0].total).toBe(1);
      expect(freshness.is_stale).toBe(true);
      expect(freshness.status).toBe("failed");
    } finally {
      dbModule.clearPoolForTesting();
      await pool.end();
    }
  });
});
