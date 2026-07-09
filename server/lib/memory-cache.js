export function createMemoryCache({ now = () => Date.now() } = {}) {
  const store = new Map();

  return {
    get(key) {
      const entry = store.get(key);
      if (!entry) {
        return null;
      }

      if (entry.expiresAt <= now()) {
        store.delete(key);
        return null;
      }

      return entry;
    },

    set(key, value, ttlMs) {
      const entry = {
        key,
        value,
        createdAt: now(),
        expiresAt: now() + ttlMs,
        ttlMs,
      };

      store.set(key, entry);
      return entry;
    },

    delete(key) {
      store.delete(key);
    },

    clear() {
      store.clear();
    },
  };
}
