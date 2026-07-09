import { createProjectRepository } from "../adapters/project-repository-adapter.js";
import { createWatchlistRepository } from "../adapters/watchlist-repository-adapter.js";

function getRepositories() {
  return {
    projectRepository: createProjectRepository(),
    watchlistRepository: createWatchlistRepository(),
  };
}

function toPayload(userId, watchlist) {
  return {
    user_id: userId,
    project_ids: [...watchlist],
  };
}

export async function getWatchlist(userId) {
  const { watchlistRepository } = getRepositories();
  const watchlist = await watchlistRepository.getWatchlist(userId);
  return toPayload(userId, watchlist);
}

export async function addWatchlistItem(projectId, userId) {
  const { projectRepository, watchlistRepository } = getRepositories();
  const exists = await projectRepository.projectExists(projectId);

  if (!exists) {
    return null;
  }

  const watchlist = await watchlistRepository.addToWatchlist(projectId, userId);
  return toPayload(userId, watchlist);
}

export async function removeWatchlistItem(projectId, userId) {
  const { watchlistRepository } = getRepositories();
  const watchlist = await watchlistRepository.removeFromWatchlist(projectId, userId);
  return toPayload(userId, watchlist);
}
