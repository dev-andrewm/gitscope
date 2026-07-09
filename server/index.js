import express from "express";
import { fileURLToPath } from "node:url";
import { GITSCOPE_DEMO_USER_EMAIL, isDatabaseConfigured } from "./lib/config.js";
import { logger } from "./lib/logger.js";
import * as projectsService from "./services/projects-service.js";
import * as watchlistService from "./services/watchlist-service.js";

const PORT = 3001;
const DEFAULT_USER = GITSCOPE_DEMO_USER_EMAIL;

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

  app.get("/api/projects", asyncHandler(async (request, response) => {
    response.json(await projectsService.listProjects(request.query, DEFAULT_USER));
  }));

  app.get("/api/projects/:id", asyncHandler(async (request, response) => {
    const project = await projectsService.getProjectById(request.params.id, DEFAULT_USER);

    if (!project) {
      response.status(404).json({ error: "Project not found" });
      return;
    }

    response.json(project);
  }));

  app.get("/api/stats", asyncHandler(async (_request, response) => {
    response.json(await projectsService.getStats(DEFAULT_USER));
  }));

  app.get("/api/watchlist", asyncHandler(async (_request, response) => {
    response.json(await watchlistService.getWatchlist(DEFAULT_USER));
  }));

  app.post("/api/watchlist", asyncHandler(async (request, response) => {
    const projectId = request.body?.project_id;

    if (!projectId) {
      response.status(400).json({ error: "project_id is required" });
      return;
    }

    const result = await watchlistService.addWatchlistItem(projectId, DEFAULT_USER);
    if (!result) {
      response.status(404).json({ error: "Project not found" });
      return;
    }

    response.status(201).json(result);
  }));

  app.delete("/api/watchlist/:projectId", asyncHandler(async (request, response) => {
    response.json(
      await watchlistService.removeWatchlistItem(request.params.projectId, DEFAULT_USER)
    );
  }));

  app.use((error, _request, response, _next) => {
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
