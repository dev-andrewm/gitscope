import repositoryFixture from "../../src/mocks/github/repository.json" with { type: "json" };
import {
  GitHubRepositorySchema,
  GitHubSearchRepositoriesResponseSchema,
} from "../../scripts/lib/github-schemas.js";

describe("github schemas", () => {
  test("accepts a valid GitHub repository payload", () => {
    expect(() => GitHubRepositorySchema.parse(repositoryFixture)).not.toThrow();
  });

  test("rejects a malformed GitHub repository payload before persistence", () => {
    const malformed = {
      ...repositoryFixture,
      stargazers_count: "70304",
    };

    expect(() => GitHubRepositorySchema.parse(malformed)).toThrow();
  });

  test("accepts a valid search repositories response payload", () => {
    const response = {
      total_count: 1,
      incomplete_results: false,
      items: [
        {
          id: repositoryFixture.id,
          name: repositoryFixture.name,
          full_name: repositoryFixture.full_name,
          owner: repositoryFixture.owner,
        },
      ],
    };

    expect(() => GitHubSearchRepositoriesResponseSchema.parse(response)).not.toThrow();
  });
});
