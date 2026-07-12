import { logger } from "./logger.js";
import { NODE_ENV } from "./config.js";

export async function sendLoginCode({ email, code, expiresAt }) {
  if (NODE_ENV === "production") {
    throw new Error("Email provider is not configured");
  }

  logger.info("auth.login_code_sent_dev", {
    email,
    code,
    expiresAt,
    provider: "dev-console",
  });
}
