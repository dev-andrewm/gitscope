import {
  GITHUB_API_BASE_URL,
  GITHUB_MAX_RETRY_ATTEMPTS,
  GITHUB_RATE_LIMIT_LOW_REMAINING,
  GITHUB_RETRY_BASE_DELAY_MS,
  GITHUB_TOKEN,
  isGitHubConfigured,
} from "./config.js";
import {
  GitHubRepositorySchema,
  GitHubSearchRepositoriesResponseSchema,
} from "../../scripts/lib/github-schemas.js";
import { logger } from "./logger.js";

let latestRateLimit = {
  remaining: null,
  resetAt: null,
};

export class GitHubRequestError extends Error {
  constructor(message, details = {}) {
    super(message);
    this.name = "GitHubRequestError";
    this.status = details.status || null;
    this.code = details.code || null;
    this.details = details;
  }
}

function buildHeaders(extra = {}) {
  const headers = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    ...extra,
  };

  if (GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${GITHUB_TOKEN}`;
  }

  return headers;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseRateLimit(response) {
  const remainingHeader = response.headers.get("x-ratelimit-remaining");
  const resetHeader = response.headers.get("x-ratelimit-reset");

  return {
    remaining: remainingHeader === null ? null : Number(remainingHeader),
    resetAt: resetHeader ? new Date(Number(resetHeader) * 1000).toISOString() : null,
  };
}

async function waitForRateLimitWindow(path) {
  if (latestRateLimit.remaining !== 0 || !latestRateLimit.resetAt) {
    return;
  }

  const waitMs = Math.max(new Date(latestRateLimit.resetAt).getTime() - Date.now(), 0);
  if (waitMs <= 0) {
    return;
  }

  logger.warn("github.rate_limit_wait", {
    path,
    wait_ms: waitMs,
    reset_at: latestRateLimit.resetAt,
  });

  await sleep(waitMs);
}

function shouldRetry(status) {
  return status === 403 || status === 429 || status >= 500;
}

function computeRetryDelayMs(attempt, rateLimit) {
  if (rateLimit.resetAt) {
    return Math.max(new Date(rateLimit.resetAt).getTime() - Date.now(), 0);
  }

  return GITHUB_RETRY_BASE_DELAY_MS * 2 ** (attempt - 1);
}

async function githubRequest(path, options = {}) {
  for (let attempt = 1; attempt <= GITHUB_MAX_RETRY_ATTEMPTS; attempt += 1) {
    await waitForRateLimitWindow(path);

    try {
      const response = await fetch(`${GITHUB_API_BASE_URL}${path}`, {
        ...options,
        headers: buildHeaders(options.headers),
      });
      const rateLimit = parseRateLimit(response);
      latestRateLimit = rateLimit;

      if (
        rateLimit.remaining !== null &&
        rateLimit.remaining <= GITHUB_RATE_LIMIT_LOW_REMAINING
      ) {
        logger.warn("github.rate_limit_low", {
          path,
          remaining: rateLimit.remaining,
          reset_at: rateLimit.resetAt,
        });
      }

      if (response.ok) {
        return response;
      }

      const body = await response.text();
      const error = new GitHubRequestError(
        `GitHub API error ${response.status}: ${body.slice(0, 220)}`,
        {
          status: response.status,
          path,
          body: body.slice(0, 220),
          rateLimit,
        }
      );

      if (attempt < GITHUB_MAX_RETRY_ATTEMPTS && shouldRetry(response.status)) {
        const retryDelayMs = computeRetryDelayMs(attempt, rateLimit);

        logger.warn("github.request_retry", {
          path,
          attempt,
          status: response.status,
          retry_delay_ms: retryDelayMs,
          remaining: rateLimit.remaining,
          reset_at: rateLimit.resetAt,
        });

        if (retryDelayMs > 0) {
          await sleep(retryDelayMs);
        }

        continue;
      }

      throw error;
    } catch (error) {
      if (error instanceof GitHubRequestError) {
        throw error;
      }

      if (attempt >= GITHUB_MAX_RETRY_ATTEMPTS) {
        throw new GitHubRequestError(`GitHub network error: ${error.message}`, {
          code: error.code || "network_error",
          path,
        });
      }

      const retryDelayMs = GITHUB_RETRY_BASE_DELAY_MS * 2 ** (attempt - 1);
      logger.warn("github.network_retry", {
        path,
        attempt,
        retry_delay_ms: retryDelayMs,
        error,
      });
      await sleep(retryDelayMs);
    }
  }
}

export async function searchRepositories({ query, page = 1, perPage = 20, sort = "updated", order = "desc" }) {
  if (!isGitHubConfigured()) {
    throw new Error("GITHUB_TOKEN is not configured");
  }

  const params = new URLSearchParams({
    q: query,
    page: String(page),
    per_page: String(perPage),
    sort,
    order,
  });

  const response = await githubRequest(`/search/repositories?${params.toString()}`);
  return GitHubSearchRepositoriesResponseSchema.parse(await response.json());
}

export async function fetchRepository(owner, repo) {
  const response = await githubRequest(`/repos/${owner}/${repo}`);
  return GitHubRepositorySchema.parse(await response.json());
}

export async function fetchReadme(owner, repo) {
  const response = await githubRequest(`/repos/${owner}/${repo}/readme`, {
    headers: {
      Accept: "application/vnd.github.raw+json",
    },
  });

  const text = await response.text();
  return {
    text,
    sha: response.headers.get("etag") || null,
  };
}

export function resetGitHubClientStateForTesting() {
  latestRateLimit = {
    remaining: null,
    resetAt: null,
  };
}
