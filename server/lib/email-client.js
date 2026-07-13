import { logger } from "./logger.js";
import { AUTH_EMAIL_FROM, NODE_ENV, RESEND_API_KEY } from "./config.js";
import { normalizeServerLocale, serverT } from "./i18n.js";

export async function sendLoginCode({ email, code, expiresAt, locale = "pt-BR" }) {
  if (RESEND_API_KEY && AUTH_EMAIL_FROM) {
    await sendWithResend({ email, code, expiresAt, locale });
    return;
  }

  if (NODE_ENV === "production") {
    throw new Error(serverT(locale, "errors.emailNotConfigured"));
  }

  logger.info("auth.login_code_sent_dev", {
    email,
    code,
    expiresAt,
    locale: normalizeServerLocale(locale),
    provider: "dev-console",
  });
}

async function sendWithResend({ email, code, expiresAt, locale }) {
  const content = buildLoginEmail({ code, expiresAt, locale });
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: AUTH_EMAIL_FROM,
      to: email,
      ...content,
    }),
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    logger.error("auth.email_send_failed", {
      provider: "resend",
      status: response.status,
      error: payload.message || payload.error || "unknown_error",
    });
    throw new Error(serverT(locale, "errors.emailSendFailed"));
  }

  logger.info("auth.login_code_sent", {
    email,
    expiresAt,
    locale: normalizeServerLocale(locale),
    provider: "resend",
  });
}

export function buildLoginEmail({ code, expiresAt, locale = "pt-BR" }) {
  const normalizedLocale = normalizeServerLocale(locale);
  const formattedExpiration = formatExpiration(expiresAt, normalizedLocale);

  return {
    subject: serverT(normalizedLocale, "email.subject"),
    text: serverT(normalizedLocale, "email.text", {
      code,
      expiresAt: formattedExpiration,
    }),
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #0b171c;">
        <h1 style="margin-bottom: 12px;">GitScope</h1>
        <p>${serverT(normalizedLocale, "email.instruction")}</p>
        <p style="font-size: 28px; font-weight: 700; letter-spacing: 6px;">${code}</p>
        <p>${serverT(normalizedLocale, "email.expiration", {
          expiresAt: formattedExpiration,
        })}</p>
      </div>
    `,
  };
}

function formatExpiration(expiresAt, locale) {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(expiresAt));
}
