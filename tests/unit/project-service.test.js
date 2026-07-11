import { getProjectById, listProjects } from "../../server/lib/project-service.js";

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

  test("filters by selected languages and keeps the full language option list available", () => {
    const baselineLanguages = listProjects({}).available_filters.languages;
    const selectedLanguages = baselineLanguages.slice(0, Math.min(2, baselineLanguages.length));

    expect(selectedLanguages.length).toBeGreaterThan(0);

    const filteredResponse = listProjects({ language: selectedLanguages });

    expect(filteredResponse.items.length).toBeGreaterThan(0);
    expect(filteredResponse.items.every((project) => selectedLanguages.includes(project.language))).toBe(true);
    expect(filteredResponse.available_filters.languages).toEqual(baselineLanguages);
    expect(filteredResponse.available_filters.language_counts[selectedLanguages[0]]).toBeGreaterThan(0);

    if (selectedLanguages[1]) {
      expect(filteredResponse.available_filters.language_counts[selectedLanguages[1]]).toBeGreaterThan(0);
    }
  });

  test("paginates filtered results without changing the total count", () => {
    const firstPage = listProjects({ min_score: 55, page: 1, page_size: 1 });
    const secondPage = listProjects({ min_score: 55, page: 2, page_size: 1 });

    expect(firstPage.items).toHaveLength(1);
    expect(secondPage.items).toHaveLength(1);
    expect(firstPage.total).toBe(secondPage.total);
    expect(firstPage.items[0].id).not.toBe(secondPage.items[0].id);
  });

  test("clamps invalid pagination inputs to safe bounds", () => {
    const response = listProjects({ page: 0, page_size: 1000 });

    expect(response.page).toBe(1);
    expect(response.page_size).toBe(50);
    expect(response.items.length).toBeLessThanOrEqual(50);
  });

  test("keeps all insight options available after selecting one insight", () => {
    const allInsights = listProjects({}).available_filters.insights;
    const selectedInsight = allInsights[0];

    expect(selectedInsight).toBeTruthy();

    const filteredResponse = listProjects({ insight: selectedInsight });

    expect(filteredResponse.items.length).toBeGreaterThan(0);
    expect(filteredResponse.available_filters.insights).toEqual(allInsights);
  });

  test("filters to saved projects when watchlist_only is true", () => {
    const projectId = listProjects({ page_size: 1 }).items[0].id;
    const response = listProjects({ watchlist_only: "true" }, new Set([projectId]));

    expect(response.items.length).toBe(1);
    expect(response.items[0].id).toBe(projectId);
    expect(response.items[0].saved).toBe(true);
  });

  test("marks project detail as saved when project is in watchlist", () => {
    const projectId = listProjects({ page_size: 1 }).items[0].id;
    const project = getProjectById(projectId, new Set([projectId]));

    expect(project).toBeTruthy();
    expect(project.saved).toBe(true);
  });
});
