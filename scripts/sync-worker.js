import { isDatabaseConfigured, isGitHubConfigured } from "../server/lib/config.js";
import { logger } from "../server/lib/logger.js";
import { createGitHubSyncWorker, parseSyncWorkerArgs } from "./lib/github-sync-worker.js";

const workerOptions = parseSyncWorkerArgs(process.argv.slice(2));

if (!isDatabaseConfigured() && !workerOptions.syncOptions.dryRun) {
  throw new Error("DATABASE_URL is not configured");
}

if (!isGitHubConfigured()) {
  throw new Error("GITHUB_TOKEN is not configured");
}

const worker = createGitHubSyncWorker(workerOptions);

process.on("SIGINT", () => {
  worker.stop();
  process.exit(0);
});

process.on("SIGTERM", () => {
  worker.stop();
  process.exit(0);
});

const startupResult = await worker.start();

if (workerOptions.runOnce) {
  worker.stop();
  logger.info("sync.worker_once_completed", {});

  if (startupResult?.status === "failed") {
    process.exitCode = 1;
  }
}
