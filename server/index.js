import express from "express";
import { fileURLToPath } from "node:url";
import * as sampleProjectService from "./lib/project-service.js";
import * as dbProjectService from "./lib/db-project-service.js";
import { GITSCOPE_DEMO_USER_EMAIL, isDatabaseConfigured } from "./lib/config.js";
import {
  addToWatchlist,
  getWatchlist,
  removeFromWatchlist,
} from "./lib/watchlist-store.js";

const PORT = 3001;
const DEFAULT_USER = GITSCOPE_DEMO_USER_EMAIL;

function projectService() {
  return isDatabaseConfigured() ? dbProjectService : sampleProjectService;
}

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

  app.get("/api/projects", async (request, response) => {
    const watchlist = await getWatchlist(DEFAULT_USER);
    const data = await projectService().listProjects(request.query, watchlist);
    response.json(data);
  });

  app.get("/api/projects/:id", async (request, response) => {
    const watchlist = await getWatchlist(DEFAULT_USER);
    const project = await projectService().getProjectById(request.params.id, watchlist);

    if (!project) {
      response.status(404).json({ error: "Project not found" });
      return;
    }

    response.json(project);
  });

  app.get("/api/stats", async (_request, response) => {
    const watchlist = await getWatchlist(DEFAULT_USER);
    response.json(await projectService().getStats(watchlist));
  });

  app.get("/api/watchlist", async (_request, response) => {
    const watchlist = await getWatchlist(DEFAULT_USER);
    response.json({ user_id: DEFAULT_USER, project_ids: [...watchlist] });
  });

  app.post("/api/watchlist", async (request, response) => {
    const projectId = request.body?.project_id;

    if (!projectId) {
      response.status(400).json({ error: "project_id is required" });
      return;
    }

    const project = await projectService().getProjectById(projectId);
    if (!project) {
      response.status(404).json({ error: "Project not found" });
      return;
    }

    const watchlist = await addToWatchlist(projectId, DEFAULT_USER);
    response.status(201).json({ user_id: DEFAULT_USER, project_ids: [...watchlist] });
  });

  app.delete("/api/watchlist/:projectId", async (request, response) => {
    const watchlist = await removeFromWatchlist(request.params.projectId, DEFAULT_USER);
    response.json({ user_id: DEFAULT_USER, project_ids: [...watchlist] });
  });

  return app;
}

const currentFile = fileURLToPath(import.meta.url);
if (process.argv[1] === currentFile) {
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`GitScope API running at http://localhost:${PORT}`);
  });
}
