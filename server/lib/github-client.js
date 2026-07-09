import { GITHUB_API_BASE_URL, GITHUB_TOKEN, isGitHubConfigured } from "./config.js";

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

async function githubRequest(path, options = {}) {
  const response = await fetch(`${GITHUB_API_BASE_URL}${path}`, {
    ...options,
    headers: buildHeaders(options.headers),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`GitHub API error ${response.status}: ${body.slice(0, 220)}`);
  }

  return response;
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
  return response.json();
}

export async function fetchRepository(owner, repo) {
  const response = await githubRequest(`/repos/${owner}/${repo}`);
  return response.json();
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
