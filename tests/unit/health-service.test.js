import { getHealth } from "../../server/services/health-service.js";

describe("health service", () => {
  test("reports a reachable configured database", async () => {
    await expect(
      getHealth({
        isConfigured: () => true,
        checkDatabase: vi.fn().mockResolvedValue(undefined),
        nodeEnv: "production",
      })
    ).resolves.toEqual({
      ok: true,
      databaseConfigured: true,
      databaseReachable: true,
    });
  });

  test("fails production readiness when the database is unavailable", async () => {
    await expect(
      getHealth({
        isConfigured: () => true,
        checkDatabase: vi.fn().mockRejectedValue(new Error("offline")),
        nodeEnv: "production",
      })
    ).resolves.toEqual({
      ok: false,
      databaseConfigured: true,
      databaseReachable: false,
    });
  });

  test("allows local development without PostgreSQL", async () => {
    await expect(
      getHealth({ isConfigured: () => false, nodeEnv: "development" })
    ).resolves.toMatchObject({ ok: true, databaseConfigured: false });
  });
});
