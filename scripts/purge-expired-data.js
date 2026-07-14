import { isDatabaseConfigured } from "../server/lib/config.js";
import { logger } from "../server/lib/logger.js";
import { runDataRetention } from "../server/services/data-retention-service.js";

if (!isDatabaseConfigured()) {
  throw new Error("DATABASE_URL is not configured");
}

const result = await runDataRetention();
logger.info("maintenance.retention_finished", result);
