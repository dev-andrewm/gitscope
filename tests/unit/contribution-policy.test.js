import { validateContributionPolicy } from "../../scripts/validate-contribution-policy.js";

describe("contribution policy", () => {
  test.each([
    ["feat/language-filter", "feat(filters): add language filter"],
    ["fix/mobile/category-overflow", "fix(mobile): contain category filter"],
    ["docs/contributing", "docs: clarify contribution workflow"],
    ["dependabot/npm_and_yarn/express-5.2.1", "build(deps): bump express"],
  ])("accepts branch %s and title %s", (branch, title) => {
    expect(validateContributionPolicy({ branch, title })).toEqual([]);
  });

  test("rejects direct, ambiguous, or malformed contributions", () => {
    expect(
      validateContributionPolicy({
        branch: "main",
        title: "Updated files",
      })
    ).toEqual([
      expect.stringContaining("Invalid branch"),
      expect.stringContaining("Invalid pull request title"),
    ]);
  });

  test("rejects uppercase and whitespace in branch names", () => {
    const errors = validateContributionPolicy({
      branch: "feat/New Feature",
      title: "feat: add feature",
    });

    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("Invalid branch");
  });

  test.each(["feat/", "fix/mobile/", "docs/-guide"])(
    "rejects incomplete branch %s",
    (branch) => {
      expect(
        validateContributionPolicy({ branch, title: "feat: add feature" })
      ).toEqual([expect.stringContaining("Invalid branch")]);
    }
  );
});
