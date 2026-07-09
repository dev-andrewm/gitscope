import { startTransition, useActionState, useEffect, useEffectEvent, useState } from "react";
import { addWatchlistItem, removeWatchlistItem } from "../lib/api.js";

const INITIAL_ACTION_STATE = {
  status: "idle",
  projectId: "",
  projectIds: [],
  error: "",
};

/**
 * @typedef {Object} WatchlistActionPayload
 * @property {string} projectId
 * @property {boolean} isSaved
 */

/**
 * @typedef {Object} WatchlistActionResult
 * @property {"idle" | "success" | "error"} status
 * @property {string} projectId
 * @property {string[]} projectIds
 * @property {string} error
 */

/**
 * @param {{
 *   onSuccess?: (result: WatchlistActionResult) => void,
 *   onError?: (message: string) => void,
 * }} options
 */
export function useWatchlistAction(options = {}) {
  const onSuccess = useEffectEvent(options.onSuccess || (() => {}));
  const onError = useEffectEvent(options.onError || (() => {}));
  const [pendingProjectId, setPendingProjectId] = useState("");
  const [actionState, submitAction, isPending] = useActionState(
    /**
     * @param {WatchlistActionResult} _previousState
     * @param {WatchlistActionPayload} payload
     * @returns {Promise<WatchlistActionResult>}
     */
    async (_previousState, payload) => {
      try {
        const response = payload.isSaved
          ? await removeWatchlistItem(payload.projectId)
          : await addWatchlistItem(payload.projectId);

        return {
          status: "success",
          projectId: payload.projectId,
          projectIds: response.project_ids,
          error: "",
        };
      } catch (error) {
        return {
          status: "error",
          projectId: payload.projectId,
          projectIds: [],
          error: error.message || "Nao foi possivel atualizar a watchlist.",
        };
      }
    },
    INITIAL_ACTION_STATE
  );

  useEffect(() => {
    if (actionState.status === "success") {
      onSuccess(actionState);
    } else if (actionState.status === "error") {
      onError(actionState.error);
    }
  }, [actionState, onError, onSuccess]);

  useEffect(() => {
    if (!isPending && pendingProjectId) {
      setPendingProjectId("");
    }
  }, [isPending, pendingProjectId]);

  return {
    isPending,
    pendingProjectId,
    /**
     * @param {string} projectId
     * @param {boolean} isSaved
     */
    toggle(projectId, isSaved) {
      setPendingProjectId(projectId);
      startTransition(() => {
        submitAction({ projectId, isSaved });
      });
    },
  };
}
