import "./load-env.js";

export const DATABASE_URL = process.env.DATABASE_URL || "";
export const GITHUB_TOKEN = process.env.GITHUB_TOKEN || "";
export const GITHUB_API_BASE_URL =
  process.env.GITHUB_API_BASE_URL || "https://api.github.com";
export const GITSCOPE_DEMO_USER_EMAIL =
  process.env.GITSCOPE_DEMO_USER_EMAIL || "demo@gitscope.local";

export function isDatabaseConfigured() {
  return Boolean(DATABASE_URL);
}

export function isGitHubConfigured() {
  return Boolean(GITHUB_TOKEN);
}
