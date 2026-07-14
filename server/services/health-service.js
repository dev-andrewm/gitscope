import { isDatabaseConfigured, NODE_ENV } from "../lib/config.js";
import { query } from "../lib/db.js";

export async function getHealth(options = {}) {
  const databaseConfigured = (options.isConfigured || isDatabaseConfigured)();
  const nodeEnv = options.nodeEnv || NODE_ENV;

  if (!databaseConfigured) {
    return {
      ok: nodeEnv !== "production",
      databaseConfigured: false,
      databaseReachable: false,
    };
  }

  try {
    await (options.checkDatabase || checkDatabase)();
    return {
      ok: true,
      databaseConfigured: true,
      databaseReachable: true,
    };
  } catch {
    return {
      ok: false,
      databaseConfigured: true,
      databaseReachable: false,
    };
  }
}

async function checkDatabase() {
  await query("select 1");
}
