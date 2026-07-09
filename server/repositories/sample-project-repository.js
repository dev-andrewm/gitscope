import * as legacyProjectRepository from "../lib/project-service.js";

export function listProjects(filters = {}, watchlist = new Set()) {
  return legacyProjectRepository.listProjects(filters, watchlist);
}

export function getProjectById(projectId, watchlist = new Set()) {
  return legacyProjectRepository.getProjectById(projectId, watchlist);
}

export function getStats(watchlist = new Set()) {
  return legacyProjectRepository.getStats(watchlist);
}

export function projectExists(projectId) {
  return Boolean(legacyProjectRepository.getProjectById(projectId, new Set()));
}
