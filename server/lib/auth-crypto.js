import crypto from "node:crypto";
import { AUTH_SECRET } from "./config.js";

export function generateLoginCode() {
  return String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
}

export function generateSessionToken() {
  return crypto.randomBytes(32).toString("base64url");
}

export function hashSecret(value) {
  return crypto
    .createHmac("sha256", AUTH_SECRET)
    .update(String(value))
    .digest("hex");
}

export function safeEqual(left, right) {
  const leftBuffer = Buffer.from(String(left));
  const rightBuffer = Buffer.from(String(right));

  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(leftBuffer, rightBuffer);
}
