import { isDatabaseConfigured, isGitHubConfigured } from "../server/lib/config.js";
import { logger } from "../server/lib/logger.js";
import { parseSyncArgs, runGitHubSync } from "./lib/github-sync-service.js";

const options = parseSyncArgs(process.argv.slice(2));

if (!isDatabaseConfigured() && !options.dryRun) {
  throw new Error("DATABASE_URL is not configured");
}

if (!isGitHubConfigured()) {
  throw new Error("GITHUB_TOKEN is not configured");
}

const result = await runGitHubSync(options);

logger.info("sync.finished", {
  status: result.status,
  synced: result.synced.length,
  skipped: result.skipped,
  processed: result.processed,
  query_count: result.queryCount,
  error_count: result.errors.length,
});

if (result.status === "failed") {
  process.exitCode = 1;
}
