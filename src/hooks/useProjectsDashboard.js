import { startTransition, useEffect, useMemo, useState } from "react";
import { fetchProjects, fetchStats, fetchWatchlist } from "../lib/api.js";
import { useWatchlistAction } from "./useWatchlistAction.js";

export function useProjectsDashboard({ queryParams, applyAvailableFilters }) {
  const [projects, setProjects] = useState([]);
  const [totalProjects, setTotalProjects] = useState(0);
  const [stats, setStats] = useState(null);
  const [freshness, setFreshness] = useState(null);
  const [watchlist, setWatchlist] = useState(new Set());
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [error, setError] = useState("");
  const watchlistKey = useMemo(() => [...watchlist].sort().join("|"), [watchlist]);

  const watchlistAction = useWatchlistAction({
    onSuccess(result) {
      startTransition(() => {
        const nextWatchlist = new Set(result.projectIds);
        setWatchlist(nextWatchlist);
        setStats((current) =>
          current ? { ...current, watchlist_total: nextWatchlist.size } : current
        );
        setProjects((current) =>
          current.map((project) => ({
            ...project,
            saved: nextWatchlist.has(project.id),
          }))
        );
      });
    },
    onError(message) {
      setError(message);
    },
  });

  useEffect(() => {
    let cancelled = false;

    async function loadInitialState() {
      try {
        const [statsResponse, watchlistResponse] = await Promise.all([
          fetchStats(),
          fetchWatchlist(),
        ]);

        if (cancelled) {
          return;
        }

        setStats(statsResponse);
        setFreshness(statsResponse.freshness || null);
        setWatchlist(new Set(watchlistResponse.project_ids));
      } catch (requestError) {
        if (!cancelled) {
          setError(requestError.message);
        }
      }
    }

    loadInitialState();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setIsLoadingList(true);
    setError("");

    async function loadProjects() {
      try {
        const response = await fetchProjects(queryParams);

        if (cancelled) {
          return;
        }

        setProjects(response.items);
        setTotalProjects(response.total);
        applyAvailableFilters(response.available_filters);
        setFreshness(response.freshness || null);
      } catch (requestError) {
        if (!cancelled) {
          setError(requestError.message);
          setProjects([]);
        }
      } finally {
        if (!cancelled) {
          setIsLoadingList(false);
        }
      }
    }

    loadProjects();

    return () => {
      cancelled = true;
    };
  }, [applyAvailableFilters, queryParams, watchlistKey]);

  return {
    projects,
    totalProjects,
    stats,
    freshness,
    setFreshness,
    watchlist,
    isLoadingList,
    error,
    setError,
    watchlistAction,
  };
}
