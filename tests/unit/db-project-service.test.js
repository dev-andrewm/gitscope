import { normalizeLanguageCounts } from "../../server/lib/db-project-service.js";

describe("PostgreSQL project service helpers", () => {
  test("normalizes language counts before exposing available filters", () => {
    expect(normalizeLanguageCounts({ Python: "27", TypeScript: 28 })).toEqual({
      Python: 27,
      TypeScript: 28,
    });
    expect(normalizeLanguageCounts(new Map([["C++", 5]]))).toEqual({ "C++": 5 });
    expect(normalizeLanguageCounts(JSON.stringify({ Go: 10 }))).toEqual({ Go: 10 });
  });
});
