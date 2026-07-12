import { logger } from "./logger.js";
import { AUTH_EMAIL_FROM, NODE_ENV, RESEND_API_KEY } from "./config.js";

export async function sendLoginCode({ email, code, expiresAt }) {
  if (RESEND_API_KEY && AUTH_EMAIL_FROM) {
    await sendWithResend({ email, code, expiresAt });
    return;
  }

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

async function sendWithResend({ email, code, expiresAt }) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: AUTH_EMAIL_FROM,
      to: email,
      subject: "Seu codigo de acesso ao GitScope",
      text: `Seu codigo de acesso ao GitScope e ${code}. Ele expira em ${formatExpiration(expiresAt)}.`,
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #0b171c;">
          <h1 style="margin-bottom: 12px;">GitScope</h1>
          <p>Use o codigo abaixo para acessar sua conta:</p>
          <p style="font-size: 28px; font-weight: 700; letter-spacing: 6px;">${code}</p>
          <p>Este codigo expira em ${formatExpiration(expiresAt)}.</p>
        </div>
      `,
    }),
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    logger.error("auth.email_send_failed", {
      provider: "resend",
      status: response.status,
      error: payload.message || payload.error || "unknown_error",
    });
    throw new Error("Nao foi possivel enviar o codigo por email.");
  }

  logger.info("auth.login_code_sent", {
    email,
    expiresAt,
    provider: "resend",
  });
}

function formatExpiration(expiresAt) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(expiresAt));
}
