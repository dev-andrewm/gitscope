import * as legacyProjectRepository from "../lib/db-project-service.js";

export function listProjects(filters = {}, watchlist = new Set()) {
  return legacyProjectRepository.listProjects(filters, watchlist);
}

export function getProjectById(projectId, watchlist = new Set()) {
  return legacyProjectRepository.getProjectById(projectId, watchlist);
}

export function getStats(watchlist = new Set()) {
  return legacyProjectRepository.getStats(watchlist);
}

export async function projectExists(projectId) {
  return legacyProjectRepository.projectExists(projectId);
}
