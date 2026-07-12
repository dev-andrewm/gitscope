import express from "express";
import { fileURLToPath } from "node:url";
import { isDatabaseConfigured } from "./lib/config.js";
import { logger } from "./lib/logger.js";
import { clearSessionCookie, readCookie, setSessionCookie } from "./lib/session-cookie.js";
import { requireAuth } from "./middleware/require-auth.js";
import * as authService from "./services/auth-service.js";
import * as projectsService from "./services/projects-service.js";
import * as watchlistService from "./services/watchlist-service.js";

const PORT = 3001;

export function createApp() {
  const app = express();

  app.use(express.json());

  app.get("/api/health", (_request, response) => {
    response.json({
      ok: true,
      service: "gitscope-api",
      databaseConfigured: isDatabaseConfigured(),
    });
  });

  app.post("/api/auth/request-code", asyncHandler(async (request, response) => {
    const result = await authService.requestLoginCode(
      request.body?.email,
      getRequestMetadata(request)
    );

    response.status(202).json(result);
  }));

  app.post("/api/auth/verify-code", asyncHandler(async (request, response) => {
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
  }));

  app.get("/api/auth/session", asyncHandler(async (request, response) => {
    const result = await authService.getSession(readCookie(request));
    response.json(result);
  }));

  app.post("/api/auth/logout", asyncHandler(async (request, response) => {
    await authService.logout(readCookie(request));
    clearSessionCookie(response);
    response.json({ authenticated: false });
  }));

  app.get("/api/projects", requireAuth, asyncHandler(async (request, response) => {
    response.json(await projectsService.listProjects(request.query, request.user.email));
  }));

  app.get("/api/projects/:id", requireAuth, asyncHandler(async (request, response) => {
    const project = await projectsService.getProjectById(
      request.params.id,
      request.user.email
    );

    if (!project) {
      response.status(404).json({ error: "Project not found" });
      return;
    }

    response.json(project);
  }));

  app.get("/api/stats", requireAuth, asyncHandler(async (request, response) => {
    response.json(await projectsService.getStats(request.user.email));
  }));

  app.get("/api/watchlist", requireAuth, asyncHandler(async (request, response) => {
    response.json(await watchlistService.getWatchlist(request.user.email));
  }));

  app.post("/api/watchlist", requireAuth, asyncHandler(async (request, response) => {
    const projectId = request.body?.project_id;

    if (!projectId) {
      response.status(400).json({ error: "project_id is required" });
      return;
    }

    const result = await watchlistService.addWatchlistItem(
      projectId,
      request.user.email
    );
    if (!result) {
      response.status(404).json({ error: "Project not found" });
      return;
    }

    response.status(201).json(result);
  }));

  app.delete("/api/watchlist/:projectId", requireAuth, asyncHandler(async (request, response) => {
    response.json(
      await watchlistService.removeWatchlistItem(
        request.params.projectId,
        request.user.email
      )
    );
  }));

  app.use((error, _request, response, _next) => {
    if (error instanceof authService.AuthError) {
      response.status(400).json({
        error: error.message,
        code: error.code,
      });
      return;
    }

    logger.error("api.request_failed", { error });
    response.status(503).json({
      error: "Servico temporariamente indisponivel.",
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
  };
}

const currentFile = fileURLToPath(import.meta.url);
if (process.argv[1] === currentFile) {
  const app = createApp();
  app.listen(PORT, () => {
    logger.info("api.started", {
      port: PORT,
      url: `http://localhost:${PORT}`,
    });
  });
}
