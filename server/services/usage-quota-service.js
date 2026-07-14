import { USER_DAILY_READ_QUOTA } from "../lib/config.js";
import * as usageQuotaRepository from "../repositories/postgres-usage-quota-repository.js";

export async function consumeDailyReadQuota(email, options = {}) {
  const now = options.now?.() || new Date();
  const limit = options.limit || USER_DAILY_READ_QUOTA;
  const repository = options.repository || usageQuotaRepository;
  const usageDate = now.toISOString().slice(0, 10);
  const usage = await repository.incrementDailyUsage(email, usageDate);
  const count = Number(usage.request_count);

  return {
    allowed: count <= limit,
    count,
    limit,
    remaining: Math.max(0, limit - count),
    resetAt: nextUtcDay(now),
  };
}

function nextUtcDay(now) {
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1)
  );
}
