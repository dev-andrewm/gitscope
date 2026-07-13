const authErrorKeys = {
  INVALID_EMAIL: "auth.errors.invalidEmail",
  INVALID_CODE: "auth.errors.invalidCode",
  EXPIRED_CODE: "auth.errors.expiredCode",
  TOO_MANY_ATTEMPTS: "auth.errors.tooManyAttempts",
  AUTH_API_UNAVAILABLE: "auth.errors.apiUnavailable",
  AUTH_API_NOT_FOUND: "auth.errors.apiUnavailable",
};

export function getAuthErrorTranslationKey(error, fallbackKey) {
  if (error?.translationKey) {
    return error.translationKey;
  }

  if (error?.code && authErrorKeys[error.code]) {
    return authErrorKeys[error.code];
  }

  if (error?.status === 429) {
    return "auth.errors.rateLimited";
  }

  if (error?.status >= 500 || error?.status === 404) {
    return "auth.errors.apiUnavailable";
  }

  return fallbackKey;
}
