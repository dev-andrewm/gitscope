import { useCallback, useEffect, useState } from "react";
import {
  fetchAuthSession,
  logoutSession,
  requestLoginCode,
  verifyLoginCode,
} from "../lib/api.js";

export function useAuthSession() {
  const [session, setSession] = useState({
    status: "checking",
    user: null,
    expiresAt: "",
    error: "",
  });

  useEffect(() => {
    let cancelled = false;

    async function loadSession() {
      try {
        const response = await fetchAuthSession();

        if (cancelled) {
          return;
        }

        setSession({
          status: response.authenticated ? "authenticated" : "anonymous",
          user: response.user || null,
          expiresAt: response.session_expires_at || "",
          error: "",
        });
      } catch (error) {
        if (!cancelled) {
          setSession({
            status: "anonymous",
            user: null,
            expiresAt: "",
            error: error.message || "Nao foi possivel validar sua sessao.",
          });
        }
      }
    }

    loadSession();

    return () => {
      cancelled = true;
    };
  }, []);

  const sendCode = useCallback(async (email) => {
    return requestLoginCode(email);
  }, []);

  const verifyCode = useCallback(async ({ email, code }) => {
    const response = await verifyLoginCode({ email, code });

    setSession({
      status: "authenticated",
      user: response.user,
      expiresAt: response.session_expires_at,
      error: "",
    });

    return response;
  }, []);

  const logout = useCallback(async () => {
    await logoutSession();
    setSession({
      status: "anonymous",
      user: null,
      expiresAt: "",
      error: "",
    });
  }, []);

  return {
    ...session,
    isChecking: session.status === "checking",
    isAuthenticated: session.status === "authenticated",
    sendCode,
    verifyCode,
    logout,
  };
}
