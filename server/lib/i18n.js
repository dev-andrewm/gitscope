const supportedLocales = ["pt-BR", "en", "es"];
const defaultLocale = "pt-BR";

const messages = {
  "pt-BR": {
    errors: {
      invalidEmail: "Informe um email válido para continuar.",
      invalidCode: "Código inválido ou expirado.",
      tooManyAttempts: "Muitas tentativas. Solicite um novo código.",
      emailNotConfigured: "O provedor de email não está configurado.",
      emailSendFailed: "Não foi possível enviar o código por email.",
      authenticationRequired: "Autenticação obrigatória.",
      rateLimited: "Muitas requisições. Tente novamente em instantes.",
      dailyQuotaExceeded: "Sua cota diária de consultas foi atingida. Tente novamente amanhã.",
      accountConfirmationRequired: "Confirme seu email para excluir a conta.",
      originNotAllowed: "Origem da requisição não permitida.",
      unknownFilter: "Filtro desconhecido: {filter}",
      searchTooLong: "A busca deve ter no máximo 80 caracteres.",
      pageRange: "A página deve estar entre 1 e 100.",
      pageSizeRange: "Os itens por página devem estar entre 1 e 50.",
      languageLimit: "Selecione no máximo 10 linguagens por busca.",
      projectNotFound: "Projeto não encontrado.",
      projectIdRequired: "project_id é obrigatório.",
      serviceUnavailable: "Serviço temporariamente indisponível.",
    },
    email: {
      subject: "Seu código de acesso ao GitScope",
      text: "Seu código de acesso ao GitScope é {code}. Ele expira em {expiresAt}.",
      instruction: "Use o código abaixo para acessar sua conta:",
      expiration: "Este código expira em {expiresAt}.",
    },
  },
  en: {
    errors: {
      invalidEmail: "Enter a valid email to continue.",
      invalidCode: "Invalid or expired code.",
      tooManyAttempts: "Too many attempts. Request a new code.",
      emailNotConfigured: "The email provider is not configured.",
      emailSendFailed: "We could not send the code by email.",
      authenticationRequired: "Authentication required.",
      rateLimited: "Too many requests. Try again in a moment.",
      dailyQuotaExceeded: "Your daily query quota has been reached. Try again tomorrow.",
      accountConfirmationRequired: "Confirm your email to delete the account.",
      originNotAllowed: "Request origin is not allowed.",
      unknownFilter: "Unknown filter: {filter}",
      searchTooLong: "Search must be at most 80 characters.",
      pageRange: "Page must be between 1 and 100.",
      pageSizeRange: "Items per page must be between 1 and 50.",
      languageLimit: "Select at most 10 languages per search.",
      projectNotFound: "Project not found.",
      projectIdRequired: "project_id is required.",
      serviceUnavailable: "Service temporarily unavailable.",
    },
    email: {
      subject: "Your GitScope access code",
      text: "Your GitScope access code is {code}. It expires at {expiresAt}.",
      instruction: "Use the code below to access your account:",
      expiration: "This code expires at {expiresAt}.",
    },
  },
  es: {
    errors: {
      invalidEmail: "Ingresa un correo válido para continuar.",
      invalidCode: "Código inválido o vencido.",
      tooManyAttempts: "Demasiados intentos. Solicita un código nuevo.",
      emailNotConfigured: "El proveedor de correo no está configurado.",
      emailSendFailed: "No se pudo enviar el código por correo.",
      authenticationRequired: "Autenticación obligatoria.",
      rateLimited: "Demasiadas solicitudes. Inténtalo de nuevo en unos instantes.",
      dailyQuotaExceeded: "Alcanzaste tu cuota diaria de consultas. Inténtalo de nuevo mañana.",
      accountConfirmationRequired: "Confirma tu correo para eliminar la cuenta.",
      originNotAllowed: "El origen de la solicitud no está permitido.",
      unknownFilter: "Filtro desconocido: {filter}",
      searchTooLong: "La búsqueda debe tener como máximo 80 caracteres.",
      pageRange: "La página debe estar entre 1 y 100.",
      pageSizeRange: "Los elementos por página deben estar entre 1 y 50.",
      languageLimit: "Selecciona como máximo 10 lenguajes por búsqueda.",
      projectNotFound: "Proyecto no encontrado.",
      projectIdRequired: "project_id es obligatorio.",
      serviceUnavailable: "Servicio temporalmente no disponible.",
    },
    email: {
      subject: "Tu código de acceso a GitScope",
      text: "Tu código de acceso a GitScope es {code}. Vence a las {expiresAt}.",
      instruction: "Usa el código a continuación para acceder a tu cuenta:",
      expiration: "Este código vence a las {expiresAt}.",
    },
  },
};

export function normalizeServerLocale(value) {
  const requested = String(value || "")
    .split(",")[0]
    .split(";")[0]
    .trim();

  if (supportedLocales.includes(requested)) {
    return requested;
  }

  const language = requested.toLowerCase().split("-")[0];
  return supportedLocales.find((locale) => locale.toLowerCase().split("-")[0] === language)
    || defaultLocale;
}

export function serverT(locale, key, params = {}) {
  const normalizedLocale = normalizeServerLocale(locale);
  const template = getNestedValue(messages[normalizedLocale], key)
    ?? getNestedValue(messages[defaultLocale], key)
    ?? key;

  return String(template).replace(/\{(\w+)\}/g, (_match, paramKey) =>
    params[paramKey] === undefined ? "" : String(params[paramKey])
  );
}

export function resolveRequestLocale(request, _response, next) {
  request.locale = normalizeServerLocale(request.get("accept-language"));
  next();
}

function getNestedValue(source, key) {
  return key.split(".").reduce((current, segment) => current?.[segment], source);
}
