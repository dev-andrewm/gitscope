import { createProjectRepository } from "../adapters/project-repository-adapter.js";
import { createWatchlistRepository } from "../adapters/watchlist-repository-adapter.js";
import { localizeProjectResponse } from "../lib/project-localizer.js";

function getRepositories() {
  return {
    projectRepository: createProjectRepository(),
    watchlistRepository: createWatchlistRepository(),
  };
}

export async function listProjects(filters = {}, userId, locale = "pt-BR") {
  const { projectRepository, watchlistRepository } = getRepositories();
  const watchlist = await watchlistRepository.getWatchlist(userId);
  return localizeProjectResponse(
    await projectRepository.listProjects(filters, watchlist),
    locale
  );
}

export async function getProjectById(projectId, userId, locale = "pt-BR") {
  const { projectRepository, watchlistRepository } = getRepositories();
  const watchlist = await watchlistRepository.getWatchlist(userId);
  return localizeProjectResponse(
    await projectRepository.getProjectById(projectId, watchlist),
    locale
  );
}

export async function getStats(userId, locale = "pt-BR") {
  const { projectRepository, watchlistRepository } = getRepositories();
  const watchlist = await watchlistRepository.getWatchlist(userId);
  return localizeProjectResponse(await projectRepository.getStats(watchlist), locale);
}
