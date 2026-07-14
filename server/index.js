import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { NODE_ENV } from "./lib/config.js";
import { logger } from "./lib/logger.js";
import { resolveRequestLocale, serverT } from "./lib/i18n.js";
import { clearSessionCookie, readCookie, setSessionCookie } from "./lib/session-cookie.js";
import { requireAuth } from "./middleware/require-auth.js";
import { createDailyUserQuota } from "./middleware/daily-user-quota.js";
import { attachRequestContext } from "./middleware/request-context.js";
import { createRateLimit, getRequestIp } from "./middleware/rate-limit.js";
import { validateOrigin } from "./middleware/validate-origin.js";
import { validateProjectFilters } from "./middleware/validate-project-filters.js";
import * as authService from "./services/auth-service.js";
import * as healthService from "./services/health-service.js";
import * as projectsService from "./services/projects-service.js";
import * as watchlistService from "./services/watchlist-service.js";

const PORT = Number(process.env.PORT || 3001);
const currentFile = fileURLToPath(import.meta.url);
const currentDir = path.dirname(currentFile);
const clientDistDir = path.resolve(currentDir, "..", "dist");
const globalRateLimit = createRateLimit({
  keyPrefix: "global",
  windowMs: 15 * 60 * 1000,
  max: 300,
});
const authRequestCodeRateLimit = createRateLimit({
  keyPrefix: "auth:request-code",
  windowMs: 60 * 60 * 1000,
  max: 10,
  keyGenerator: (request) =>
    `${getRequestIp(request)}:${String(request.body?.email || "").trim().toLowerCase()}`,
});
const authVerifyCodeRateLimit = createRateLimit({
  keyPrefix: "auth:verify-code",
  windowMs: 60 * 60 * 1000,
  max: 20,
  keyGenerator: (request) =>
    `${getRequestIp(request)}:${String(request.body?.email || "").trim().toLowerCase()}`,
});
const authenticatedRateLimit = createRateLimit({
  keyPrefix: "authenticated",
  windowMs: 60 * 1000,
  max: 120,
  keyGenerator: (request) => request.user?.email || getRequestIp(request),
});
const watchlistMutationRateLimit = createRateLimit({
  keyPrefix: "watchlist:mutation",
  windowMs: 60 * 1000,
  max: 30,
  keyGenerator: (request) => request.user?.email || getRequestIp(request),
});
const dailyUserReadQuota = createDailyUserQuota();

export function createApp() {
  const app = express();

  app.set("trust proxy", 1);
  app.use(express.json());
  app.use(resolveRequestLocale);
  app.use(attachRequestContext);

  app.get("/api/health", asyncHandler(async (_request, response) => {
    const health = await healthService.getHealth();
    response.status(health.ok ? 200 : 503);
    response.json({
      ...health,
      service: "gitscope-api",
    });
  }));

  app.use(globalRateLimit);
  app.use(validateOrigin);

  app.post(
    "/api/auth/request-code",
    authRequestCodeRateLimit,
    asyncHandler(async (request, response) => {
      const result = await authService.requestLoginCode(
        request.body?.email,
        getRequestMetadata(request)
      );

      response.status(202).json(result);
    })
  );

  app.post(
    "/api/auth/verify-code",
    authVerifyCodeRateLimit,
    asyncHandler(async (request, response) => {
      const result = await authService.verifyLoginCode(
        request.body?.email,
        request.body?.code,
        getRequestMetadata(request)
      );

      setSessionCookie(response, result.token);

      response.json({
        authenticated: true,
        user: result.user,
        session_expires_at: result.session_expires_at,
      });
    })
  );

  app.get("/api/auth/session", asyncHandler(async (request, response) => {
    const result = await authService.getSession(readCookie(request));
    response.json(result);
  }));

  app.post("/api/auth/logout", asyncHandler(async (request, response) => {
    await authService.logout(readCookie(request));
    clearSessionCookie(response);
    response.json({ authenticated: false });
  }));

  app.delete(
    "/api/account",
    requireAuth,
    authenticatedRateLimit,
    asyncHandler(async (request, response) => {
      await authService.deleteAccount(
        request.user.email,
        request.body?.confirmation
      );
      clearSessionCookie(response);
      response.status(204).end();
    })
  );

  app.get(
    "/api/projects",
    requireAuth,
    authenticatedRateLimit,
    dailyUserReadQuota,
    validateProjectFilters,
    asyncHandler(async (request, response) => {
      response.json(
        await projectsService.listProjects(
          request.query,
          request.user.email,
          request.locale
        )
      );
    })
  );

  app.get(
    "/api/projects/:id",
    requireAuth,
    authenticatedRateLimit,
    dailyUserReadQuota,
    asyncHandler(async (request, response) => {
      const project = await projectsService.getProjectById(
        request.params.id,
        request.user.email,
        request.locale
      );

      if (!project) {
        response.status(404).json({ error: serverT(request.locale, "errors.projectNotFound") });
        return;
      }

      response.json(project);
    })
  );

  app.get(
    "/api/stats",
    requireAuth,
    authenticatedRateLimit,
    dailyUserReadQuota,
    asyncHandler(async (request, response) => {
      response.json(await projectsService.getStats(request.user.email, request.locale));
    })
  );

  app.get(
    "/api/watchlist",
    requireAuth,
    authenticatedRateLimit,
    dailyUserReadQuota,
    asyncHandler(async (request, response) => {
      response.json(await watchlistService.getWatchlist(request.user.email));
    })
  );

  app.post(
    "/api/watchlist",
    requireAuth,
    authenticatedRateLimit,
    watchlistMutationRateLimit,
    asyncHandler(async (request, response) => {
      const projectId = request.body?.project_id;

      if (!projectId) {
        response.status(400).json({
          error: serverT(request.locale, "errors.projectIdRequired"),
        });
        return;
      }

      const result = await watchlistService.addWatchlistItem(
        projectId,
        request.user.email
      );
      if (!result) {
        response.status(404).json({ error: serverT(request.locale, "errors.projectNotFound") });
        return;
      }

      response.status(201).json(result);
    })
  );

  app.delete(
    "/api/watchlist/:projectId",
    requireAuth,
    authenticatedRateLimit,
    watchlistMutationRateLimit,
    asyncHandler(async (request, response) => {
      response.json(
        await watchlistService.removeWatchlistItem(
          request.params.projectId,
          request.user.email
        )
      );
    })
  );

  if (NODE_ENV === "production") {
    app.use(express.static(clientDistDir));
    app.get(/^(?!\/api(?:\/|$)).*/, (_request, response) => {
      response.sendFile(path.join(clientDistDir, "index.html"));
    });
  }

  app.use((error, request, response, _next) => {
    if (error instanceof authService.AuthError) {
      response.status(400).json({
        error:
          error.code === "ACCOUNT_CONFIRMATION_REQUIRED"
            ? serverT(request.locale, "errors.accountConfirmationRequired")
            : error.message,
        code: error.code,
      });
      return;
    }

    logger.error("api.request_failed", {
      error,
      request_id: request.requestId,
    });
    response.status(503).json({
      error: serverT(request.locale, "errors.serviceUnavailable"),
    });
  });

  return app;
}

function asyncHandler(handler) {
  return (request, response, next) => {
    Promise.resolve(handler(request, response, next)).catch(next);
  };
}

function getRequestMetadata(request) {
  return {
    requestIp: request.ip || request.socket?.remoteAddress || "",
    userAgent: request.get("user-agent") || "",
    locale: request.locale,
  };
}

if (process.argv[1] === currentFile) {
  const app = createApp();
  app.listen(PORT, () => {
    logger.info("api.started", {
      port: PORT,
      url: `http://localhost:${PORT}`,
    });
  });
}
