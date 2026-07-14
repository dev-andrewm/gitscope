import { useState } from "react";
import { LanguageSelector } from "../i18n/LanguageSelector.jsx";
import { getAuthErrorTranslationKey } from "../../i18n/auth-errors.js";
import { useI18n } from "../../i18n/i18n.jsx";

export function VegaLoginScreen({ onSendCode, onVerifyCode, initialError = null }) {
  const { locale, t } = useI18n();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState("email");
  const [expiresAt, setExpiresAt] = useState("");
  const [feedbackKey, setFeedbackKey] = useState("");
  const [feedbackError, setFeedbackError] = useState(initialError);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleRequestCode(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setFeedbackKey("");
    setFeedbackError(null);

    try {
      const response = await onSendCode(email);
      setEmail(response.email);
      setExpiresAt(response.expires_at);
      setStep("code");
      setFeedbackKey("auth.codeSent");
    } catch (error) {
      setFeedbackError(error);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleVerifyCode(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setFeedbackKey("");
    setFeedbackError(null);

    try {
      await onVerifyCode({ email, code });
    } catch (error) {
      setFeedbackError(error);
    } finally {
      setIsSubmitting(false);
    }
  }

  const expiresAtLabel = expiresAt
    ? new Intl.DateTimeFormat(locale, {
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(expiresAt))
    : "";
  const feedback = feedbackKey
    ? t(feedbackKey)
    : feedbackError
      ? t(
          getAuthErrorTranslationKey(
            feedbackError,
            step === "email" ? "auth.errors.requestCode" : "auth.errors.verifyCode"
          )
        )
      : "";

  return (
    <div className="auth-screen">
      <div className="auth-screen__ambient auth-screen__ambient--a"></div>
      <div className="auth-screen__ambient auth-screen__ambient--b"></div>

      <main className="auth-screen__shell">
        <section className="auth-card panel">
          <LanguageSelector className="language-selector--auth" />

          <div className="auth-card__brand">
            <p className="eyebrow">{t("auth.protectedAccess")}</p>
            <h1>GitScope</h1>
            <p>{t("auth.introduction")}</p>
          </div>

          <form
            className="auth-form"
            onSubmit={step === "email" ? handleRequestCode : handleVerifyCode}
          >
            <label className="auth-form__field">
              <span>{t("auth.email")}</span>
              <input
                type="email"
                autoComplete="email"
                placeholder={t("auth.emailPlaceholder")}
                value={email}
                disabled={isSubmitting || step === "code"}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>

            {step === "code" ? (
              <label className="auth-form__field">
                <span>{t("auth.accessCode")}</span>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="000000"
                  value={code}
                  maxLength={6}
                  onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
                  required
                />
              </label>
            ) : null}

            {feedback ? (
              <p className="auth-form__feedback" role="status">
                {feedback}
              </p>
            ) : null}

            {expiresAtLabel ? (
              <p className="auth-form__hint">
                {t("auth.codeValidUntil", { time: expiresAtLabel })}
              </p>
            ) : null}

            <div className="auth-form__actions">
              {step === "code" ? (
                <button
                  className="ghost-button button button--ghost"
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => {
                    setStep("email");
                    setCode("");
                    setFeedbackKey("");
                    setFeedbackError(null);
                  }}
                >
                  {t("auth.changeEmail")}
                </button>
              ) : null}

              <button className="auth-form__submit" type="submit" disabled={isSubmitting}>
                {isSubmitting
                  ? t("auth.wait")
                  : step === "email"
                    ? t("auth.sendCode")
                    : t("auth.signIn")}
              </button>
            </div>
          </form>

          <p className="auth-card__privacy">
            {t("auth.privacyNotice")} {" "}
            <a href="/privacy.html" target="_blank" rel="noreferrer">
              {t("common.privacy")}
            </a>
          </p>
        </section>
      </main>
    </div>
  );
}
