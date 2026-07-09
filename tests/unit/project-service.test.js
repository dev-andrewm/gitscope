import { listProjects } from "../../server/lib/project-service.js";

describe("project service filters", () => {
  test("keeps all category options available after selecting one category", () => {
    const allCategories = listProjects({}).available_filters.categories;
    const selectedCategory = allCategories[0];

    expect(selectedCategory).toBeTruthy();

    const filteredResponse = listProjects({ category: selectedCategory });

    expect(filteredResponse.items.length).toBeGreaterThan(0);
    expect(filteredResponse.available_filters.categories).toEqual(allCategories);
  });

  test("keeps all category options available even with other active filters", () => {
    const baselineCategories = listProjects({}).available_filters.categories;
    const selectedCategory = baselineCategories[0];

    const filteredResponse = listProjects({
      category: selectedCategory,
      min_score: 70,
      search: "agent",
    });

    expect(filteredResponse.available_filters.categories).toEqual(baselineCategories);
  });

  test("supports filtering by more than one language at the same time", () => {
    const selectedLanguages = ["Python", "TypeScript"];
    const filteredResponse = listProjects({
      language: selectedLanguages,
    });

    expect(filteredResponse.items.length).toBeGreaterThan(0);
    expect(
      filteredResponse.items.every((project) =>
        selectedLanguages.includes(project.language)
      )
    ).toBe(true);
  });
});
