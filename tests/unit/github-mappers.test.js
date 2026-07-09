import repositoryFixture from "../../src/mocks/github/repository.json" with { type: "json" };
import {
  mapGitHubRepositoryToAnalysisInput,
  mapGitHubRepositoryToRepositoryRecord,
  mapGitHubRepositoryToSnapshotRecord,
} from "../../scripts/lib/github-mappers.js";

describe("github mappers", () => {
  test("maps a GitHub repository payload into the repository persistence record", () => {
    const record = mapGitHubRepositoryToRepositoryRecord(repositoryFixture);

    expect(record).toEqual({
      projectKey: "openhands-openhands",
      githubId: 771302083,
      fullName: "OpenHands/OpenHands",
      ownerLogin: "OpenHands",
      repoName: "OpenHands",
      htmlUrl: "https://github.com/OpenHands/OpenHands",
      description: "OpenHands: AI-Driven Development",
      language: "Python",
      topics: [
        "agent",
        "artificial-intelligence",
        "chatgpt",
        "developer-tools",
        "llm",
        "openai",
      ],
      defaultBranch: "main",
      starsCount: 70304,
      forksCount: 8797,
      openIssuesCount: 343,
      watchersCount: 70304,
      subscribersCount: 914,
      sizeKb: 154321,
      createdAtGitHub: "2024-03-09T12:00:00.000Z",
      updatedAtGitHub: "2026-07-09T10:30:00.000Z",
      pushedAtGitHub: "2026-07-09T10:15:00.000Z",
      archived: false,
      fork: false,
    });
  });

  test("maps a GitHub repository payload into analysis input without leaking API field names", () => {
    const input = mapGitHubRepositoryToAnalysisInput(
      repositoryFixture,
      "# OpenHands\n\nOpenHands: AI-Driven Development",
      42
    );

    expect(input.repoName).toBe("OpenHands");
    expect(input.fullName).toBe("OpenHands/OpenHands");
    expect(input.language).toBe("Python");
    expect(input.starsCount).toBe(70304);
    expect(input.forksCount).toBe(8797);
    expect(input.issuesCount).toBe(343);
    expect(input.growth30d).toBe(42);
    expect(input.readmeText).toContain("OpenHands");
    expect(input.updatedDaysAgo).toBeGreaterThanOrEqual(0);
  });

  test("maps a GitHub repository payload into a snapshot record", () => {
    const snapshot = mapGitHubRepositoryToSnapshotRecord(99, repositoryFixture);

    expect(snapshot).toEqual({
      repositoryId: 99,
      snapshotDate: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
      starsCount: 70304,
      forksCount: 8797,
      openIssuesCount: 343,
      watchersCount: 70304,
      pushedAtGitHub: "2026-07-09T10:15:00.000Z",
    });
  });
});
