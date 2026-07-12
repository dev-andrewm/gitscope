import { validateProjectFilters } from "../../server/middleware/validate-project-filters.js";

describe("validateProjectFilters middleware", () => {
  test("normalizes valid project filters", () => {
    const request = {
      query: {
        search: "  agent  ",
        page: "2",
        page_size: "50",
        language: ["Python", "TypeScript"],
      },
    };
    const response = createResponse();
    const next = vi.fn();

    validateProjectFilters(request, response, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(request.query.search).toBe("agent");
    expect(request.query.page).toBe("2");
    expect(request.query.page_size).toBe("50");
  });

  test("rejects unknown filters", () => {
    const response = createResponse();
    const next = vi.fn();

    validateProjectFilters({ query: { unsafe: "1" } }, response, next);

    expect(response.statusCode).toBe(400);
    expect(next).not.toHaveBeenCalled();
  });

  test("rejects excessive search and language filters", () => {
    const longSearchResponse = createResponse();
    const languageResponse = createResponse();

    validateProjectFilters(
      { query: { search: "x".repeat(81) } },
      longSearchResponse,
      vi.fn()
    );
    validateProjectFilters(
      { query: { language: Array.from({ length: 11 }, (_, index) => `Lang${index}`) } },
      languageResponse,
      vi.fn()
    );

    expect(longSearchResponse.statusCode).toBe(400);
    expect(languageResponse.statusCode).toBe(400);
  });
});

function createResponse() {
  return {
    statusCode: 200,
    payload: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.payload = payload;
      return this;
    },
  };
}
