import { isDatabaseConfigured, PROJECT_READ_CACHE_TTL_MS } from "../lib/config.js";
import { createCachedProjectRepository } from "../repositories/cached-project-repository.js";
import * as postgresProjectRepository from "../repositories/postgres-project-repository.js";
import * as sampleProjectRepository from "../repositories/sample-project-repository.js";

let cachedRepository = null;

export function createProjectRepository() {
  if (!cachedRepository) {
    const baseRepository = isDatabaseConfigured()
      ? postgresProjectRepository
      : sampleProjectRepository;
    cachedRepository = createCachedProjectRepository(baseRepository, {
      ttlMs: PROJECT_READ_CACHE_TTL_MS,
    });
  }

  return cachedRepository;
}
