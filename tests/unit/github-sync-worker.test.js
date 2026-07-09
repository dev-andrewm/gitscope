import { describe, expect, test, vi } from "vitest";
import {
  createGitHubSyncWorker,
  parseSyncWorkerArgs,
} from "../../scripts/lib/github-sync-worker.js";

describe("github sync worker", () => {
  test("parses worker-specific args without losing sync args", () => {
    const options = parseSyncWorkerArgs([
      "--query=topic:ai",
      "--interval-ms=5000",
      "--once",
      "--no-readme",
    ]);

    expect(options.intervalMs).toBe(5000);
    expect(options.runOnce).toBe(true);
    expect(options.runOnStart).toBe(true);
    expect(options.syncOptions.includeReadme).toBe(false);
    expect(options.syncOptions.queries).toEqual(["topic:ai"]);
  });

  test("schedules periodic sync runs outside the api process", async () => {
    const syncRunner = vi.fn(async () => ({
      status: "completed",
      synced: [],
      skipped: 0,
      processed: 0,
      errors: [],
    }));
    const scheduler = {
      setInterval: vi.fn((callback, intervalMs) => {
        scheduler.callback = callback;
        scheduler.intervalMs = intervalMs;
        return 7;
      }),
      clearInterval: vi.fn(),
    };
    const logger = {
      info: vi.fn(),
      warn: vi.fn(),
      error: vi.fn(),
    };

    const worker = createGitHubSyncWorker({
      syncOptions: { queries: ["topic:ai"], pageCount: 1, perPage: 10, includeReadme: true },
      intervalMs: 12_000,
      runOnStart: false,
      logger,
      scheduler,
      syncRunner,
    });

    await worker.start();

    expect(syncRunner).not.toHaveBeenCalled();
    expect(scheduler.setInterval).toHaveBeenCalledTimes(1);
    expect(scheduler.intervalMs).toBe(12_000);

    await scheduler.callback();
    expect(syncRunner).toHaveBeenCalledTimes(1);

    worker.stop();
    expect(scheduler.clearInterval).toHaveBeenCalledWith(7);
  });

  test("skips overlapping cycles when the previous sync is still running", async () => {
    let releaseRun;
    const syncRunner = vi.fn(
      () =>
        new Promise((resolve) => {
          releaseRun = () =>
            resolve({
              status: "completed",
              synced: [],
              skipped: 0,
              processed: 0,
              errors: [],
            });
        })
    );
    const logger = {
      info: vi.fn(),
      warn: vi.fn(),
      error: vi.fn(),
    };

    const worker = createGitHubSyncWorker({
      syncOptions: { queries: ["topic:ai"], pageCount: 1, perPage: 10, includeReadme: true },
      runOnStart: false,
      syncRunner,
      logger,
      scheduler: {
        setInterval: vi.fn(),
        clearInterval: vi.fn(),
      },
    });

    const firstRun = worker.runCycle("manual");
    const skippedRun = await worker.runCycle("manual-overlap");

    expect(skippedRun).toBeNull();
    expect(logger.warn).toHaveBeenCalledWith("sync.worker_cycle_skipped", {
      trigger: "manual-overlap",
      reason: "already_running",
    });

    releaseRun();
    await firstRun;
    expect(syncRunner).toHaveBeenCalledTimes(1);
  });
});
