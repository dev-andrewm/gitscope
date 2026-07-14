// @ts-check

import { defaultLocale, localeStorageKey } from "../i18n/locales.js";

/**
 * @typedef {Object} DeliveryMetadata
 * @property {"cache>repository"} strategy
 * @property {"cache" | "repository"} source
 * @property {string} cached_at
 * @property {string} expires_at
 * @property {number} ttl_ms
 */

/**
 * @typedef {Object} FreshnessMetadata
 * @property {string} source
 * @property {boolean} is_stale
 * @property {string} status
 * @property {string} reason
 * @property {string} message
 * @property {string | null} last_collected_at
 * @property {string | null} last_attempted_sync_at
 * @property {string | null} last_successful_sync_at
 */

/**
 * @typedef {Object} WatchlistResponse
 * @property {string} user_id
 * @property {string[]} project_ids
 */

/**
 * @typedef {Object} ProjectRecord
 * @property {string} id
 * @property {number} github_id
 * @property {string} repo_name
 * @property {string} owner_login
 * @property {string} full_name
 * @property {string} html_url
 * @property {string | null} description
 * @property {string | null} language
 * @property {string[]} topics
 * @property {number} stars_count
 * @property {number} forks_count
 * @property {number} open_issues_count
 * @property {number} growth_7d
 * @property {number} growth_30d
 * @property {number} updated_days_ago
 * @property {string} updated_at_github
 * @property {string} category
 * @property {number} confidence
 * @property {string} insight
 * @property {string} insight_tone
 * @property {string} insight_note
 * @property {{
 *   traction: number,
 *   activity: number,
 *   clarity: number,
 *   commercial: number,
 *   score: number,
 * }} metrics
 * @property {string[]} reasons
 * @property {string[]} signals
 * @property {string[]} commercial_signals
 * @property {string[]} risks
 * @property {string} readme_excerpt
 * @property {boolean} saved
 * @property {FreshnessMetadata} freshness
 * @property {DeliveryMetadata=} delivery
 */

/**
 * @typedef {Object} ProjectListResponse
 * @property {ProjectRecord[]} items
 * @property {number} page
 * @property {number} page_size
 * @property {number} total
 * @property {FreshnessMetadata} freshness
 * @property {{
 *   categories: string[],
 *   insights: string[],
 *   languages: string[],
 *   language_counts: Record<string, number>,
 * }} available_filters
 * @property {DeliveryMetadata=} delivery
 */

/**
 * @typedef {Object} StatsResponse
 * @property {number} repositories_total
 * @property {number} high_priority_total
 * @property {number} opportunities_total
 * @property {number} average_score
 * @property {{ full_name: string, growth_30d: number }} fastest_growing
 * @property {number} watchlist_total
 * @property {FreshnessMetadata} freshness
 * @property {DeliveryMetadata=} delivery
 */

/**
 * @template T
 * @param {string} path
 * @param {RequestInit} [options]
 * @returns {Promise<T>}
 */
export const authUnauthorizedEvent = "gitscope:auth-unauthorized";

export class ApiError extends Error {
  constructor(message, { code = "", status = 0 } = {}) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
  }
}

async function request(path, options = {}) {
  let response;

  try {
    response = await fetch(path, {
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        "Accept-Language": getClientLocale(),
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch (error) {
    throw new ApiError(
      path.startsWith("/api/auth")
        ? "API de autenticacao indisponivel. Verifique se o backend esta rodando."
        : error.message,
      { code: path.startsWith("/api/auth") ? "AUTH_API_UNAVAILABLE" : "" }
    );
  }

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));

    if (
      response.status === 401 &&
      !path.startsWith("/api/auth") &&
      typeof window !== "undefined"
    ) {
      window.dispatchEvent(new Event(authUnauthorizedEvent));
    }

    throw new ApiError(payload.error || getFallbackErrorMessage(path, response.status), {
      code:
        payload.code ||
        (path.startsWith("/api/auth") && response.status === 404
          ? "AUTH_API_NOT_FOUND"
          : ""),
      status: response.status,
    });
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

function getClientLocale() {
  if (typeof localStorage === "undefined") {
    return defaultLocale;
  }

  try {
    return localStorage.getItem(localeStorageKey) || defaultLocale;
  } catch {
    return defaultLocale;
  }
}

function getFallbackErrorMessage(path, status) {
  if (path.startsWith("/api/auth") && status === 404) {
    return "API de autenticacao nao encontrada. Inicie o backend do GitScope.";
  }

  return `Request failed: ${status}`;
}

/**
 * @param {Record<string, string | string[] | number | boolean | null | undefined>} filters
 * @returns {Promise<ProjectListResponse>}
 */
export function fetchProjects(filters) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      value
        .filter((item) => item !== undefined && item !== null && item !== "" && item !== "all")
        .forEach((item) => params.append(key, String(item)));
      return;
    }

    if (value !== undefined && value !== null && value !== "" && value !== "all") {
      params.set(key, String(value));
    }
  });

  return request(`/api/projects?${params.toString()}`);
}

/**
 * @param {string} projectId
 * @returns {Promise<ProjectRecord>}
 */
export function fetchProject(projectId) {
  return request(`/api/projects/${projectId}`);
}

/** @returns {Promise<StatsResponse>} */
export function fetchStats() {
  return request("/api/stats");
}

/** @returns {Promise<WatchlistResponse>} */
export function fetchWatchlist() {
  return request("/api/watchlist");
}

/**
 * @param {string} projectId
 * @returns {Promise<WatchlistResponse>}
 */
export function addWatchlistItem(projectId) {
  return request("/api/watchlist", {
    method: "POST",
    body: JSON.stringify({ project_id: projectId }),
  });
}

/**
 * @param {string} projectId
 * @returns {Promise<WatchlistResponse>}
 */
export function removeWatchlistItem(projectId) {
  return request(`/api/watchlist/${projectId}`, {
    method: "DELETE",
  });
}

/** @returns {Promise<{ authenticated: boolean, user: { id: string, email: string } | null, session_expires_at?: string }>} */
export function fetchAuthSession() {
  return request("/api/auth/session");
}

/**
 * @param {string} email
 * @returns {Promise<{ accepted: boolean, email: string, expires_at: string }>}
 */
export function requestLoginCode(email) {
  return request("/api/auth/request-code", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

/**
 * @param {{ email: string, code: string }} payload
 * @returns {Promise<{ authenticated: boolean, user: { id: string, email: string }, session_expires_at: string }>}
 */
export function verifyLoginCode(payload) {
  return request("/api/auth/verify-code", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/** @returns {Promise<{ authenticated: boolean }>} */
export function logoutSession() {
  return request("/api/auth/logout", {
    method: "POST",
  });
}

/**
 * @param {string} confirmation
 * @returns {Promise<null>}
 */
export function deleteAccount(confirmation) {
  return request("/api/account", {
    method: "DELETE",
    body: JSON.stringify({ confirmation }),
  });
}
