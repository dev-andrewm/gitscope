import {
  AUTH_CODE_RETENTION_DAYS,
  AUTH_SESSION_RETENTION_DAYS,
  USER_USAGE_RETENTION_DAYS,
} from "../lib/config.js";
import * as dataRetentionRepository from "../repositories/postgres-data-retention-repository.js";

const dayMs = 24 * 60 * 60 * 1000;

export async function runDataRetention(options = {}) {
  const now = options.now?.() || new Date();
  const repository = options.repository || dataRetentionRepository;

  return repository.purgeExpiredData({
    loginCodeCutoff: subtractDays(now, options.loginCodeDays || AUTH_CODE_RETENTION_DAYS),
    sessionCutoff: subtractDays(now, options.sessionDays || AUTH_SESSION_RETENTION_DAYS),
    usageCutoff: subtractDays(now, options.usageDays || USER_USAGE_RETENTION_DAYS)
      .toISOString()
      .slice(0, 10),
  });
}

function subtractDays(date, days) {
  return new Date(date.getTime() - days * dayMs);
}
