import { fetchProjects } from "../../src/lib/api.js";

describe("api client", () => {
  test("serializes multiple language filters as repeated query params", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [],
        page: 1,
        page_size: 20,
        total: 0,
        freshness: {},
        available_filters: {
          categories: [],
          insights: [],
          languages: [],
          language_counts: {},
        },
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    await fetchProjects({
      search: "agent",
      language: ["Python", "TypeScript"],
      page: 2,
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/projects?search=agent&language=Python&language=TypeScript&page=2",
      expect.objectContaining({
        headers: expect.objectContaining({
          "Content-Type": "application/json",
        }),
      })
    );
  });
});
