import { createMemoryCache } from "../lib/memory-cache.js";

const sharedCache = createMemoryCache();

export function createCachedProjectRepository(repository, options = {}) {
  const ttlMs = options.ttlMs ?? 30_000;
  const cache = options.cache ?? sharedCache;

  return {
    async listProjects(filters = {}, watchlist = new Set()) {
      return cachedRead({
        cache,
        ttlMs,
        key: buildCacheKey("list", { filters, watchlist }),
        loader: () => repository.listProjects(filters, watchlist),
      });
    },

    async getProjectById(projectId, watchlist = new Set()) {
      return cachedRead({
        cache,
        ttlMs,
        key: buildCacheKey("detail", { projectId, watchlist }),
        loader: () => repository.getProjectById(projectId, watchlist),
      });
    },

    async getStats(watchlist = new Set()) {
      return cachedRead({
        cache,
        ttlMs,
        key: buildCacheKey("stats", { watchlist }),
        loader: () => repository.getStats(watchlist),
      });
    },

    projectExists(projectId) {
      return repository.projectExists(projectId);
    },
  };
}

async function cachedRead({ cache, ttlMs, key, loader }) {
  const cached = cache.get(key);

  if (cached) {
    return withDeliveryMetadata(cached.value, {
      source: "cache",
      cachedAt: cached.createdAt,
      expiresAt: cached.expiresAt,
      ttlMs: cached.ttlMs,
    });
  }

  const value = await loader();
  if (value === null || value === undefined) {
    return value;
  }

  const entry = cache.set(key, value, ttlMs);
  return withDeliveryMetadata(value, {
    source: "repository",
    cachedAt: entry.createdAt,
    expiresAt: entry.expiresAt,
    ttlMs: entry.ttlMs,
  });
}

function withDeliveryMetadata(value, metadata) {
  return {
    ...value,
    delivery: {
      strategy: "cache>repository",
      source: metadata.source,
      cached_at: new Date(metadata.cachedAt).toISOString(),
      expires_at: new Date(metadata.expiresAt).toISOString(),
      ttl_ms: metadata.ttlMs,
    },
  };
}

function buildCacheKey(kind, payload) {
  return `projects:${kind}:${stableStringify({
    ...payload,
    watchlist: [...(payload.watchlist || [])].sort(),
  })}`;
}

function stableStringify(value) {
  if (Array.isArray(value)) {
    return `[${value.map((item) => stableStringify(item)).join(",")}]`;
  }

  if (value && typeof value === "object") {
    return `{${Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableStringify(value[key])}`)
      .join(",")}}`;
  }

  return JSON.stringify(value);
}
