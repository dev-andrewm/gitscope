import {
  SYNC_WORKER_INTERVAL_MS,
  SYNC_WORKER_RUN_ON_START,
} from "../../server/lib/config.js";
import { logger as defaultLogger } from "../../server/lib/logger.js";
import { parseSyncArgs, runGitHubSync } from "./github-sync-service.js";

export function parseSyncWorkerArgs(argv) {
  const syncOptions = parseSyncArgs(argv);
  const options = {
    syncOptions,
    intervalMs: SYNC_WORKER_INTERVAL_MS,
    runOnStart: SYNC_WORKER_RUN_ON_START,
    runOnce: false,
  };

  argv.forEach((arg) => {
    if (arg.startsWith("--interval-ms=")) {
      options.intervalMs = Number(arg.slice("--interval-ms=".length)) || SYNC_WORKER_INTERVAL_MS;
    } else if (arg === "--once") {
      options.runOnce = true;
    } else if (arg === "--no-run-on-start") {
      options.runOnStart = false;
    } else if (arg === "--run-on-start") {
      options.runOnStart = true;
    }
  });

  if (options.runOnce) {
    options.runOnStart = true;
  }

  return options;
}

export function createGitHubSyncWorker({
  syncOptions,
  intervalMs = SYNC_WORKER_INTERVAL_MS,
  runOnStart = SYNC_WORKER_RUN_ON_START,
  runOnce = false,
  logger = defaultLogger,
  syncRunner = runGitHubSync,
  scheduler = globalThis,
} = {}) {
  let timerId = null;
  let running = false;

  async function runCycle(trigger = "scheduled") {
    if (running) {
      logger.warn("sync.worker_cycle_skipped", {
        trigger,
        reason: "already_running",
      });
      return null;
    }

    running = true;
    logger.info("sync.worker_cycle_started", {
      trigger,
      interval_ms: intervalMs,
    });

    try {
      const result = await syncRunner(syncOptions);
      logger.info("sync.worker_cycle_finished", {
        trigger,
        status: result.status,
        synced: result.synced.length,
        skipped: result.skipped,
        processed: result.processed,
        error_count: result.errors.length,
      });
      return result;
    } finally {
      running = false;
    }
  }

  async function start() {
    logger.info("sync.worker_started", {
      interval_ms: intervalMs,
      run_on_start: runOnStart,
      run_once: runOnce,
    });

    let startupResult = null;

    if (runOnStart) {
      startupResult = await runCycle("startup");
    }

    if (!runOnce) {
      timerId = scheduler.setInterval(() => {
        void runCycle("interval");
      }, intervalMs);
    }

    return startupResult;
  }

  function stop() {
    if (timerId !== null) {
      scheduler.clearInterval(timerId);
      timerId = null;
    }

    logger.info("sync.worker_stopped", {});
  }

  return {
    start,
    stop,
    runCycle,
    isRunning() {
      return running;
    },
  };
}
