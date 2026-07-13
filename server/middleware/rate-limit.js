import { serverT } from "../lib/i18n.js";

const buckets = new Map();

export function createRateLimit({ windowMs, max, keyPrefix, keyGenerator }) {
  return (request, response, next) => {
    const now = Date.now();
    const key = `${keyPrefix}:${keyGenerator ? keyGenerator(request) : getRequestIp(request)}`;
    const bucket = buckets.get(key);

    if (!bucket || bucket.resetAt <= now) {
      buckets.set(key, {
        count: 1,
        resetAt: now + windowMs,
      });
      next();
      return;
    }

    bucket.count += 1;

    if (bucket.count > max) {
      response.setHeader("Retry-After", String(Math.ceil((bucket.resetAt - now) / 1000)));
      response.status(429).json({
        error: serverT(request.locale, "errors.rateLimited"),
      });
      return;
    }

    next();
  };
}

export function clearRateLimitBucketsForTesting() {
  buckets.clear();
}

export function getRequestIp(request) {
  return request.ip || request.socket?.remoteAddress || "unknown";
}
