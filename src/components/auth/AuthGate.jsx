import { VegaLoginScreen } from "./VegaLoginScreen.jsx";
import { getAuthErrorTranslationKey } from "../../i18n/auth-errors.js";
import { useI18n } from "../../i18n/i18n.jsx";

export function AuthGate({ auth, children }) {
  const { t } = useI18n();

  if (auth.isChecking) {
    return (
      <div className="auth-screen">
        <main className="auth-screen__shell auth-screen__shell--checking">
          <section className="auth-card panel">
            <p className="eyebrow">GitScope</p>
            <h1>{t("auth.validatingSession")}</h1>
            <p className="auth-form__hint">{t("auth.validatingAccess")}</p>
          </section>
        </main>
      </div>
    );
  }

  if (!auth.isAuthenticated) {
    return (
      <VegaLoginScreen
        onSendCode={auth.sendCode}
        onVerifyCode={auth.verifyCode}
        initialError={
          auth.error
            ? {
                ...auth.error,
                translationKey: getAuthErrorTranslationKey(
                  auth.error,
                  "auth.errors.validateSession"
                ),
              }
            : null
        }
      />
    );
  }

  return children;
}
