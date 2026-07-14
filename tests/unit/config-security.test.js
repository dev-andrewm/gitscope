import { validateAuthSecret } from "../../server/lib/config.js";

describe("production security configuration", () => {
  test("rejects missing or short authentication secrets in production", () => {
    expect(() => validateAuthSecret("", "production")).toThrow(/at least 32/);
    expect(() => validateAuthSecret("short-secret", "production")).toThrow(/at least 32/);
  });

  test("accepts a strong production secret and the local development fallback", () => {
    const productionSecret = "a-secure-production-secret-with-32-chars";

    expect(validateAuthSecret(productionSecret, "production")).toBe(productionSecret);
    expect(validateAuthSecret("local-secret", "development")).toBe("local-secret");
  });
});
