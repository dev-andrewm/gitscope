import {
  AUTH_CODE_TTL_MS,
  AUTH_MAX_CODE_ATTEMPTS,
  AUTH_SESSION_TTL_MS,
} from "../lib/config.js";
import {
  generateLoginCode,
  generateSessionToken,
  hashSecret,
  safeEqual,
} from "../lib/auth-crypto.js";
import { sendLoginCode } from "../lib/email-client.js";
import * as authRepository from "../repositories/postgres-auth-repository.js";
import { serverT } from "../lib/i18n.js";

export class AuthError extends Error {
  constructor(message, code = "AUTH_ERROR") {
    super(message);
    this.name = "AuthError";
    this.code = code;
  }
}

export function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function normalizeCode(code) {
  return String(code || "").replace(/\D/g, "").slice(0, 6);
}

export async function requestLoginCode(email, metadata = {}, options = {}) {
  const normalizedEmail = normalizeEmail(email);

  if (!isValidEmail(normalizedEmail)) {
    throw new AuthError(serverT(metadata.locale, "errors.invalidEmail"), "INVALID_EMAIL");
  }

  const code = options.code || generateLoginCode();
  const expiresAt = new Date((options.now?.() || Date.now()) + AUTH_CODE_TTL_MS);

  await authRepository.createLoginCode({
    email: normalizedEmail,
    codeHash: hashSecret(code),
    expiresAt,
    requestIp: metadata.requestIp || "",
    userAgent: metadata.userAgent || "",
  });
  await sendLoginCode({
    email: normalizedEmail,
    code,
    expiresAt: expiresAt.toISOString(),
    locale: metadata.locale,
  });

  return {
    accepted: true,
    email: normalizedEmail,
    expires_at: expiresAt.toISOString(),
  };
}

export async function verifyLoginCode(email, code, metadata = {}, options = {}) {
  const normalizedEmail = normalizeEmail(email);
  const normalizedCode = normalizeCode(code);

  if (!isValidEmail(normalizedEmail) || normalizedCode.length !== 6) {
    throw new AuthError(serverT(metadata.locale, "errors.invalidCode"), "INVALID_CODE");
  }

  const loginCode = await authRepository.getActiveLoginCode(normalizedEmail);

  if (!loginCode) {
    throw new AuthError(serverT(metadata.locale, "errors.invalidCode"), "INVALID_CODE");
  }

  const now = options.now?.() || Date.now();
  if (new Date(loginCode.expires_at).getTime() <= now) {
    await authRepository.consumeLoginCode(loginCode.id);
    throw new AuthError(serverT(metadata.locale, "errors.invalidCode"), "EXPIRED_CODE");
  }

  if (Number(loginCode.attempts) >= AUTH_MAX_CODE_ATTEMPTS) {
    await authRepository.consumeLoginCode(loginCode.id);
    throw new AuthError(
      serverT(metadata.locale, "errors.tooManyAttempts"),
      "TOO_MANY_ATTEMPTS"
    );
  }

  const nextAttempts = await authRepository.incrementLoginCodeAttempts(loginCode.id);
  const matches = safeEqual(hashSecret(normalizedCode), loginCode.code_hash);

  if (!matches) {
    if (nextAttempts >= AUTH_MAX_CODE_ATTEMPTS) {
      await authRepository.consumeLoginCode(loginCode.id);
      throw new AuthError(
        serverT(metadata.locale, "errors.tooManyAttempts"),
        "TOO_MANY_ATTEMPTS"
      );
    }

    throw new AuthError(serverT(metadata.locale, "errors.invalidCode"), "INVALID_CODE");
  }

  await authRepository.consumeLoginCode(loginCode.id);

  const token = options.sessionToken || generateSessionToken();
  const expiresAt = new Date(now + AUTH_SESSION_TTL_MS);
  const { user } = await authRepository.createSessionForEmail({
    email: normalizedEmail,
    tokenHash: hashSecret(token),
    expiresAt,
    requestIp: metadata.requestIp || "",
    userAgent: metadata.userAgent || "",
  });

  return {
    authenticated: true,
    token,
    session_expires_at: expiresAt.toISOString(),
    user: {
      id: user.id,
      email: user.email,
    },
  };
}

export async function getSession(token, options = {}) {
  if (!token) {
    return {
      authenticated: false,
      user: null,
    };
  }

  const session = await authRepository.getSessionByTokenHash(hashSecret(token));

  if (!session || session.revoked_at) {
    return {
      authenticated: false,
      user: null,
    };
  }

  const now = options.now?.() || Date.now();
  if (new Date(session.expires_at).getTime() <= now) {
    return {
      authenticated: false,
      user: null,
    };
  }

  await authRepository.touchSession(session.id);

  return {
    authenticated: true,
    user: {
      id: session.user_id,
      email: session.email,
    },
    session_expires_at: new Date(session.expires_at).toISOString(),
  };
}

export async function logout(token) {
  if (token) {
    await authRepository.revokeSession(hashSecret(token));
  }

  return {
    authenticated: false,
  };
}

export async function deleteAccount(email, confirmation) {
  const normalizedEmail = normalizeEmail(email);

  if (normalizeEmail(confirmation) !== normalizedEmail) {
    throw new AuthError(
      "Account deletion confirmation does not match",
      "ACCOUNT_CONFIRMATION_REQUIRED"
    );
  }

  return authRepository.deleteUserByEmail(normalizedEmail);
}
