import {
  buildLanguageOptions,
  normalizeLanguageCounts,
} from "../../src/hooks/useProjectFilters.js";

describe("project filter language options", () => {
  test("normalizes language counts from supported payload shapes", () => {
    expect(normalizeLanguageCounts({ Python: "2", TypeScript: 3 })).toEqual({
      Python: 2,
      TypeScript: 3,
    });
    expect(normalizeLanguageCounts(new Map([["Go", 4]]))).toEqual({ Go: 4 });
    expect(normalizeLanguageCounts(JSON.stringify({ Rust: 5 }))).toEqual({ Rust: 5 });
  });

  test("builds options from languages and language count keys without losing counts", () => {
    const options = buildLanguageOptions({
      availableFilters: {
        categories: [],
        insights: [],
        languages: ["C", "Python"],
        language_counts: {
          C: 2,
          "C++": 5,
          Python: 27,
        },
      },
      languageCatalog: ["TypeScript"],
      languageCountCatalog: {
        TypeScript: 28,
      },
      selectedLanguages: [],
    });

    expect(options).toEqual([
      { value: "C", count: 2 },
      { value: "C++", count: 5 },
      { value: "Python", count: 27 },
      { value: "TypeScript", count: 28 },
    ]);
  });
});
