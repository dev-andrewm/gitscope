async function request(path, options = {}) {
  const response = await fetch(path, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.error || `Request failed: ${response.status}`);
  }

  return response.json();
}

export function fetchProjects(filters) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "" && value !== "all") {
      params.set(key, String(value));
    }
  });

  return request(`/api/projects?${params.toString()}`);
}

export function fetchProject(projectId) {
  return request(`/api/projects/${projectId}`);
}

export function fetchStats() {
  return request("/api/stats");
}

export function fetchWatchlist() {
  return request("/api/watchlist");
}

export function addWatchlistItem(projectId) {
  return request("/api/watchlist", {
    method: "POST",
    body: JSON.stringify({ project_id: projectId }),
  });
}

export function removeWatchlistItem(projectId) {
  return request(`/api/watchlist/${projectId}`, {
    method: "DELETE",
  });
}
