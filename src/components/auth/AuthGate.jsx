import { VegaLoginScreen } from "./VegaLoginScreen.jsx";

export function AuthGate({ auth, children }) {
  if (auth.isChecking) {
    return (
      <div className="auth-screen">
        <main className="auth-screen__shell auth-screen__shell--checking">
          <section className="auth-card panel">
            <p className="eyebrow">GitScope</p>
            <h1>Validando sessao</h1>
            <p className="auth-form__hint">Aguarde enquanto verificamos seu acesso.</p>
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
        initialError={auth.error}
      />
    );
  }

  return children;
}
