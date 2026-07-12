import { useState } from "react";

export function VegaLoginScreen({ onSendCode, onVerifyCode, initialError = "" }) {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState("email");
  const [expiresAt, setExpiresAt] = useState("");
  const [feedback, setFeedback] = useState(initialError);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleRequestCode(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setFeedback("");

    try {
      const response = await onSendCode(email);
      setEmail(response.email);
      setExpiresAt(response.expires_at);
      setStep("code");
      setFeedback("Codigo enviado. Verifique seu email para continuar.");
    } catch (error) {
      setFeedback(error.message || "Nao foi possivel enviar o codigo.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleVerifyCode(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setFeedback("");

    try {
      await onVerifyCode({ email, code });
    } catch (error) {
      setFeedback(error.message || "Codigo invalido ou expirado.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const expiresAtLabel = expiresAt
    ? new Intl.DateTimeFormat("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(expiresAt))
    : "";

  return (
    <div className="auth-screen">
      <div className="auth-screen__ambient auth-screen__ambient--a"></div>
      <div className="auth-screen__ambient auth-screen__ambient--b"></div>

      <main className="auth-screen__shell">
        <section className="auth-card panel">
          <div className="auth-card__brand">
            <p className="eyebrow">Acesso protegido</p>
            <h1>GitScope</h1>
            <p>
              Informe seu email para receber um codigo temporario. O radar so
              carrega depois que a sessao for confirmada.
            </p>
          </div>

          <form
            className="auth-form"
            onSubmit={step === "email" ? handleRequestCode : handleVerifyCode}
          >
            <label className="auth-form__field">
              <span>Email</span>
              <input
                type="email"
                autoComplete="email"
                placeholder="voce@empresa.com"
                value={email}
                disabled={isSubmitting || step === "code"}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>

            {step === "code" ? (
              <label className="auth-form__field">
                <span>Codigo de acesso</span>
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
              <p className="auth-form__hint">Codigo valido ate {expiresAtLabel}.</p>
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
                    setFeedback("");
                  }}
                >
                  Trocar email
                </button>
              ) : null}

              <button className="auth-form__submit" type="submit" disabled={isSubmitting}>
                {isSubmitting
                  ? "Aguarde..."
                  : step === "email"
                    ? "Enviar codigo"
                    : "Entrar no GitScope"}
              </button>
            </div>
          </form>
        </section>

        <aside className="auth-sidecar">
          <p className="eyebrow">Protecao de uso</p>
          <h2>Login antes de qualquer consulta.</h2>
          <p>
            Essa barreira reduz abuso da chave do GitHub, limita sessoes por
            usuario e prepara o produto para cotas por email.
          </p>
        </aside>
      </main>
    </div>
  );
}
