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
});
