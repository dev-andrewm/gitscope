import { AUTH_COOKIE_NAME, AUTH_SESSION_TTL_MS, NODE_ENV } from "./config.js";

export function readCookie(request, name = AUTH_COOKIE_NAME) {
  const cookieHeader = request.headers.cookie || "";
  const cookies = cookieHeader
    .split(";")
    .map((cookie) => cookie.trim())
    .filter(Boolean);

  for (const cookie of cookies) {
    const separatorIndex = cookie.indexOf("=");

    if (separatorIndex === -1) {
      continue;
    }

    const key = cookie.slice(0, separatorIndex);
    const value = cookie.slice(separatorIndex + 1);

    if (key === name) {
      return decodeURIComponent(value);
    }
  }

  return "";
}

export function setSessionCookie(response, token, options = {}) {
  response.setHeader(
    "Set-Cookie",
    serializeCookie(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      maxAge: Math.floor((options.ttlMs || AUTH_SESSION_TTL_MS) / 1000),
      sameSite: "Lax",
      secure: NODE_ENV === "production",
      path: "/",
    })
  );
}

export function clearSessionCookie(response) {
  response.setHeader(
    "Set-Cookie",
    serializeCookie(AUTH_COOKIE_NAME, "", {
      httpOnly: true,
      maxAge: 0,
      sameSite: "Lax",
      secure: NODE_ENV === "production",
      path: "/",
    })
  );
}

function serializeCookie(name, value, options = {}) {
  const parts = [`${name}=${encodeURIComponent(value)}`];

  if (options.maxAge !== undefined) {
    parts.push(`Max-Age=${options.maxAge}`);
  }

  if (options.path) {
    parts.push(`Path=${options.path}`);
  }

  if (options.httpOnly) {
    parts.push("HttpOnly");
  }

  if (options.secure) {
    parts.push("Secure");
  }

  if (options.sameSite) {
    parts.push(`SameSite=${options.sameSite}`);
  }

  return parts.join("; ");
}
