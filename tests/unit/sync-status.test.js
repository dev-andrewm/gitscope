import { getSyncStatusMetadata } from "../../src/utils/sync-status.js";

describe("sync status metadata", () => {
  test("shows a localized same-day successful synchronization", () => {
    const now = new Date(2026, 6, 13, 18, 0);
    const synchronizedAt = new Date(2026, 6, 13, 15, 8).toISOString();

    const status = getSyncStatusMetadata(
      {
        is_stale: false,
        last_successful_sync_at: synchronizedAt,
      },
      "pt-BR",
      now
    );

    expect(status.labelKey).toBe("freshToday");
    expect(status.values.time).toMatch(/15:08/);
    expect(status.timestamp).toBe(synchronizedAt);
  });

  test("uses the last successful sync for stale data", () => {
    const now = new Date(2026, 6, 13, 18, 0);
    const successfulAt = new Date(2026, 6, 12, 9, 0).toISOString();

    const status = getSyncStatusMetadata(
      {
        is_stale: true,
        last_successful_sync_at: successfulAt,
        last_attempted_sync_at: new Date(2026, 6, 13, 15, 0).toISOString(),
      },
      "en",
      now
    );

    expect(status.labelKey).toBe("staleAt");
    expect(status.timestamp).toBe(successfulAt);
    expect(status.values.date).toBeTruthy();
  });

  test("reports running, sample, and unavailable states without a timestamp", () => {
    expect(getSyncStatusMetadata({ status: "running" }).labelKey).toBe("running");
    expect(getSyncStatusMetadata({ source: "sample" }).labelKey).toBe("sample");
    expect(getSyncStatusMetadata(null).labelKey).toBe("unavailable");
  });
});
