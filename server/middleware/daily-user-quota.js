import { serverT } from "../lib/i18n.js";
import * as usageQuotaService from "../services/usage-quota-service.js";

export function createDailyUserQuota(options = {}) {
  const consume = options.consume || usageQuotaService.consumeDailyReadQuota;

  return async (request, response, next) => {
    try {
      const quota = await consume(request.user.email);
      const resetSeconds = Math.floor(quota.resetAt.getTime() / 1000);

      response.setHeader("X-Daily-Quota-Limit", String(quota.limit));
      response.setHeader("X-Daily-Quota-Remaining", String(quota.remaining));
      response.setHeader("X-Daily-Quota-Reset", String(resetSeconds));

      if (!quota.allowed) {
        response.setHeader(
          "Retry-After",
          String(Math.max(1, resetSeconds - Math.floor(Date.now() / 1000)))
        );
        response.status(429).json({
          error: serverT(request.locale, "errors.dailyQuotaExceeded"),
          code: "DAILY_QUOTA_EXCEEDED",
        });
        return;
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}
