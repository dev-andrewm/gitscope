import { createProjectRepository } from "../adapters/project-repository-adapter.js";
import { createWatchlistRepository } from "../adapters/watchlist-repository-adapter.js";

function getRepositories() {
  return {
    projectRepository: createProjectRepository(),
    watchlistRepository: createWatchlistRepository(),
  };
}

export async function listProjects(filters = {}, userId) {
  const { projectRepository, watchlistRepository } = getRepositories();
  const watchlist = await watchlistRepository.getWatchlist(userId);
  return projectRepository.listProjects(filters, watchlist);
}

export async function getProjectById(projectId, userId) {
  const { projectRepository, watchlistRepository } = getRepositories();
  const watchlist = await watchlistRepository.getWatchlist(userId);
  return projectRepository.getProjectById(projectId, watchlist);
}

export async function getStats(userId) {
  const { projectRepository, watchlistRepository } = getRepositories();
  const watchlist = await watchlistRepository.getWatchlist(userId);
  return projectRepository.getStats(watchlist);
}
