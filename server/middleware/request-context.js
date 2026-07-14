import { randomUUID } from "node:crypto";
import { logger } from "../lib/logger.js";

export function attachRequestContext(request, response, next) {
  request.requestId = request.get("cf-ray") || randomUUID();
  response.setHeader("X-Request-ID", request.requestId);
  logger.info("api.request_received", {
    request_id: request.requestId,
    method: request.method,
    path: request.path,
  });
  next();
}
