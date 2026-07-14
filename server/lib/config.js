import "./load-env.js";

export const DATABASE_URL = process.env.DATABASE_URL || "";
export const GITHUB_TOKEN = process.env.GITHUB_TOKEN || "";
export const GITHUB_API_BASE_URL =
  process.env.GITHUB_API_BASE_URL || "https://api.github.com";
export const GITSCOPE_DEMO_USER_EMAIL =
  process.env.GITSCOPE_DEMO_USER_EMAIL || "demo@gitscope.local";
export const RESEND_API_KEY = process.env.RESEND_API_KEY || "";
export const AUTH_EMAIL_FROM = process.env.AUTH_EMAIL_FROM || "";
export const GITHUB_MAX_RETRY_ATTEMPTS = Number(process.env.GITHUB_MAX_RETRY_ATTEMPTS || 4);
export const GITHUB_RETRY_BASE_DELAY_MS = Number(
  process.env.GITHUB_RETRY_BASE_DELAY_MS || 1000
);
export const PROJECT_READ_CACHE_TTL_MS = Number(process.env.PROJECT_READ_CACHE_TTL_MS || 30000);
export const SYNC_WORKER_INTERVAL_MS = Number(process.env.SYNC_WORKER_INTERVAL_MS || 900000);
export const SYNC_WORKER_RUN_ON_START = process.env.SYNC_WORKER_RUN_ON_START !== "false";
export const AUTH_COOKIE_NAME = process.env.AUTH_COOKIE_NAME || "gitscope_session";
export const AUTH_CODE_TTL_MS = Number(process.env.AUTH_CODE_TTL_MS || 10 * 60 * 1000);
export const AUTH_SESSION_TTL_MS = Number(
  process.env.AUTH_SESSION_TTL_MS || 7 * 24 * 60 * 60 * 1000
);
export const AUTH_MAX_CODE_ATTEMPTS = Number(process.env.AUTH_MAX_CODE_ATTEMPTS || 5);
export const NODE_ENV = process.env.NODE_ENV || "development";
export const AUTH_SECRET = validateAuthSecret(
  process.env.AUTH_SECRET || "gitscope-local-development-auth-secret",
  NODE_ENV
);
export const APP_ORIGIN = process.env.APP_ORIGIN || "";
export const GITHUB_RATE_LIMIT_LOW_REMAINING = Number(
  process.env.GITHUB_RATE_LIMIT_LOW_REMAINING || 100
);

export function isDatabaseConfigured() {
  return Boolean(DATABASE_URL);
}

export function isGitHubConfigured() {
  return Boolean(GITHUB_TOKEN);
}

export function validateAuthSecret(authSecret, nodeEnv) {
  if (nodeEnv === "production" && String(authSecret || "").length < 32) {
    throw new Error("AUTH_SECRET must contain at least 32 characters in production");
  }

  return authSecret;
}
