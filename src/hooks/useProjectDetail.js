import { useCallback, useEffect, useEffectEvent, useState } from "react";
import { fetchProject } from "../lib/api.js";

/**
 * @param {{
 *   projects: Array<{ id: string }>,
 *   onFreshness?: (freshness: import("../lib/api.js").FreshnessMetadata | null) => void,
 *   onError?: (message: string) => void,
 * }} options
 */
export function useProjectDetail({ projects, onFreshness, onError }) {
  const handleFreshness = useEffectEvent(onFreshness || (() => {}));
  const handleError = useEffectEvent(onError || (() => {}));
  const [selectedId, setSelectedId] = useState(null);
  const [detailProject, setDetailProject] = useState(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  // Effect Events are intentionally omitted from the dependencies: they read the
  // latest callbacks without making the fetch effect restart on every render.
  useEffect(() => {
    if (selectedId && !projects.some((project) => project.id === selectedId)) {
      setSelectedId(null);
      setDetailProject(null);
      setIsDetailOpen(false);
    }
  }, [projects, selectedId]);

  useEffect(() => {
    let cancelled = false;

    if (!selectedId) {
      setDetailProject(null);
      return undefined;
    }

    if (!isDetailOpen) {
      setIsLoadingDetail(false);
      return undefined;
    }

    setIsLoadingDetail(true);

    async function loadProjectDetail() {
      try {
        const response = await fetchProject(selectedId);
        if (!cancelled) {
          setDetailProject(response);
          handleFreshness(response.freshness || null);
        }
      } catch (requestError) {
        if (!cancelled) {
          handleError(requestError.message);
          setDetailProject(null);
        }
      } finally {
        if (!cancelled) {
          setIsLoadingDetail(false);
        }
      }
    }

    loadProjectDetail();

    return () => {
      cancelled = true;
    };
  }, [isDetailOpen, selectedId]);

  useEffect(() => {
    if (!isDetailOpen) {
      return undefined;
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setIsDetailOpen(false);
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isDetailOpen]);

  const openDetail = useCallback((projectId) => {
    if (projectId !== selectedId) {
      setDetailProject(null);
    }

    setSelectedId(projectId);
    setIsDetailOpen(true);
  }, [selectedId]);

  const closeDetail = useCallback(() => {
    setIsDetailOpen(false);
  }, []);

  return {
    selectedId,
    detailProject,
    isLoadingDetail,
    isDetailOpen,
    openDetail,
    closeDetail,
  };
}
