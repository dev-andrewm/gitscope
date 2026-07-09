import { isDatabaseConfigured } from "../lib/config.js";
import * as fileWatchlistRepository from "../repositories/file-watchlist-repository.js";
import * as postgresWatchlistRepository from "../repositories/postgres-watchlist-repository.js";

export function createWatchlistRepository() {
  return isDatabaseConfigured() ? postgresWatchlistRepository : fileWatchlistRepository;
}
