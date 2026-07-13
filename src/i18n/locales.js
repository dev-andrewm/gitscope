export const supportedLocales = ["pt-BR", "en", "es"];
export const defaultLocale = "pt-BR";
export const localeStorageKey = "gitscope.locale";

export const localeLabels = {
  "pt-BR": "Português",
  en: "English",
  es: "Español",
};

export const dictionaries = {
  "pt-BR": {
    common: {
      language: "Idioma",
      languages: localeLabels,
    },
    auth: {
      protectedAccess: "Acesso protegido",
      introduction:
        "Informe seu email para receber um código temporário. O radar só carrega depois que a sessão for confirmada.",
      email: "Email",
      emailPlaceholder: "voce@empresa.com",
      accessCode: "Código de acesso",
      codeSent: "Código enviado. Verifique seu email para continuar.",
      codeValidUntil: "Código válido até {time}.",
      changeEmail: "Trocar email",
      wait: "Aguarde...",
      sendCode: "Enviar código",
      signIn: "Entrar no GitScope",
      validatingSession: "Validando sessão",
      validatingAccess: "Aguarde enquanto verificamos seu acesso.",
      errors: {
        invalidEmail: "Informe um email válido para continuar.",
        invalidCode: "Código inválido ou expirado.",
        expiredCode: "O código expirou. Solicite um novo código.",
        tooManyAttempts: "Muitas tentativas. Solicite um novo código.",
        rateLimited: "Muitas solicitações. Aguarde um instante e tente novamente.",
        apiUnavailable: "A autenticação está temporariamente indisponível.",
        requestCode: "Não foi possível enviar o código.",
        verifyCode: "Não foi possível confirmar o código.",
        validateSession: "Não foi possível validar sua sessão.",
      },
    },
  },
  en: {
    common: {
      language: "Language",
      languages: localeLabels,
    },
    auth: {
      protectedAccess: "Protected access",
      introduction:
        "Enter your email to receive a temporary code. The radar loads only after your session is confirmed.",
      email: "Email",
      emailPlaceholder: "you@company.com",
      accessCode: "Access code",
      codeSent: "Code sent. Check your email to continue.",
      codeValidUntil: "Code valid until {time}.",
      changeEmail: "Change email",
      wait: "Please wait...",
      sendCode: "Send code",
      signIn: "Sign in to GitScope",
      validatingSession: "Validating session",
      validatingAccess: "Please wait while we verify your access.",
      errors: {
        invalidEmail: "Enter a valid email to continue.",
        invalidCode: "Invalid or expired code.",
        expiredCode: "The code has expired. Request a new code.",
        tooManyAttempts: "Too many attempts. Request a new code.",
        rateLimited: "Too many requests. Wait a moment and try again.",
        apiUnavailable: "Authentication is temporarily unavailable.",
        requestCode: "We could not send the code.",
        verifyCode: "We could not verify the code.",
        validateSession: "We could not validate your session.",
      },
    },
  },
  es: {
    common: {
      language: "Idioma",
      languages: localeLabels,
    },
    auth: {
      protectedAccess: "Acceso protegido",
      introduction:
        "Ingresa tu correo para recibir un código temporal. El radar solo se carga después de confirmar la sesión.",
      email: "Correo electrónico",
      emailPlaceholder: "tu@empresa.com",
      accessCode: "Código de acceso",
      codeSent: "Código enviado. Revisa tu correo para continuar.",
      codeValidUntil: "Código válido hasta las {time}.",
      changeEmail: "Cambiar correo",
      wait: "Espera...",
      sendCode: "Enviar código",
      signIn: "Entrar a GitScope",
      validatingSession: "Validando sesión",
      validatingAccess: "Espera mientras verificamos tu acceso.",
      errors: {
        invalidEmail: "Ingresa un correo válido para continuar.",
        invalidCode: "Código inválido o vencido.",
        expiredCode: "El código venció. Solicita uno nuevo.",
        tooManyAttempts: "Demasiados intentos. Solicita un código nuevo.",
        rateLimited: "Demasiadas solicitudes. Espera un momento e inténtalo de nuevo.",
        apiUnavailable: "La autenticación no está disponible temporalmente.",
        requestCode: "No se pudo enviar el código.",
        verifyCode: "No se pudo confirmar el código.",
        validateSession: "No se pudo validar tu sesión.",
      },
    },
  },
};
