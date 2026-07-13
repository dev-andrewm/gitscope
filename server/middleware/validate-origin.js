import { APP_ORIGIN, NODE_ENV } from "../lib/config.js";
import { serverT } from "../lib/i18n.js";

export function validateOrigin(request, response, next) {
  if (!["POST", "PUT", "PATCH", "DELETE"].includes(request.method)) {
    next();
    return;
  }

  const allowedOrigins = getAllowedOrigins(request);
  const origin = request.get("origin");

  if (!origin && NODE_ENV !== "production") {
    next();
    return;
  }

  if (NODE_ENV !== "production" && isLocalDevelopmentOrigin(origin)) {
    next();
    return;
  }

  if (origin && allowedOrigins.includes(origin)) {
    next();
    return;
  }

  response.status(403).json({
    error: serverT(request.locale, "errors.originNotAllowed"),
  });
}

function getAllowedOrigins(request) {
  const configuredOrigins = APP_ORIGIN
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (configuredOrigins.length) {
    return configuredOrigins;
  }

  const host = request.get("host");
  if (!host) {
    return [];
  }

  return [`http://${host}`, `https://${host}`];
}

function isLocalDevelopmentOrigin(origin) {
  try {
    const { hostname } = new URL(origin);
    return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
  } catch {
    return false;
  }
}
