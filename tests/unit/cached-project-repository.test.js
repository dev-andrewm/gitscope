import { describe, expect, test, vi } from "vitest";
import { createMemoryCache } from "../../server/lib/memory-cache.js";
import { createCachedProjectRepository } from "../../server/repositories/cached-project-repository.js";

describe("cached project repository", () => {
  test("reuses the cached list response until the ttl expires", async () => {
    let now = 1_000;
    const cache = createMemoryCache({ now: () => now });
    const repository = {
      listProjects: vi.fn(async () => ({
        items: [{ id: "openhands-openhands" }],
        total: 1,
        page: 1,
        page_size: 20,
        freshness: { is_stale: false },
        available_filters: { categories: [], insights: [], languages: [] },
      })),
      getProjectById: vi.fn(),
      getStats: vi.fn(),
      projectExists: vi.fn(),
    };

    const cachedRepository = createCachedProjectRepository(repository, {
      cache,
      ttlMs: 500,
    });

    const first = await cachedRepository.listProjects({ search: "agent" }, new Set(["a"]));
    const second = await cachedRepository.listProjects({ search: "agent" }, new Set(["a"]));

    expect(repository.listProjects).toHaveBeenCalledTimes(1);
    expect(first.delivery.source).toBe("repository");
    expect(second.delivery.source).toBe("cache");

    now += 600;
    const third = await cachedRepository.listProjects({ search: "agent" }, new Set(["a"]));

    expect(repository.listProjects).toHaveBeenCalledTimes(2);
    expect(third.delivery.source).toBe("repository");
  });

  test("builds distinct cache entries for different watchlists", async () => {
    const repository = {
      listProjects: vi.fn(async (_filters, watchlist) => ({
        items: [{ id: [...watchlist][0] || "none" }],
        total: 1,
        page: 1,
        page_size: 20,
        freshness: { is_stale: false },
        available_filters: { categories: [], insights: [], languages: [] },
      })),
      getProjectById: vi.fn(),
      getStats: vi.fn(),
      projectExists: vi.fn(),
    };

    const cachedRepository = createCachedProjectRepository(repository, {
      ttlMs: 1_000,
    });

    await cachedRepository.listProjects({}, new Set(["watch-a"]));
    await cachedRepository.listProjects({}, new Set(["watch-b"]));

    expect(repository.listProjects).toHaveBeenCalledTimes(2);
  });
});
