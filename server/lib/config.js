import "./load-env.js";

export const DATABASE_URL = process.env.DATABASE_URL || "";
export const GITHUB_TOKEN = process.env.GITHUB_TOKEN || "";
export const GITHUB_API_BASE_URL =
  process.env.GITHUB_API_BASE_URL || "https://api.github.com";
export const GITSCOPE_DEMO_USER_EMAIL =
  process.env.GITSCOPE_DEMO_USER_EMAIL || "demo@gitscope.local";
export const GITHUB_MAX_RETRY_ATTEMPTS = Number(process.env.GITHUB_MAX_RETRY_ATTEMPTS || 4);
export const GITHUB_RETRY_BASE_DELAY_MS = Number(
  process.env.GITHUB_RETRY_BASE_DELAY_MS || 1000
);
export const PROJECT_READ_CACHE_TTL_MS = Number(process.env.PROJECT_READ_CACHE_TTL_MS || 30000);
export const SYNC_WORKER_INTERVAL_MS = Number(process.env.SYNC_WORKER_INTERVAL_MS || 900000);
export const SYNC_WORKER_RUN_ON_START = process.env.SYNC_WORKER_RUN_ON_START !== "false";

export function isDatabaseConfigured() {
  return Boolean(DATABASE_URL);
}

export function isGitHubConfigured() {
  return Boolean(GITHUB_TOKEN);
}
