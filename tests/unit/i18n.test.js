import { normalizeLocale, translate } from "../../src/i18n/i18n.jsx";
import { getAuthErrorTranslationKey } from "../../src/i18n/auth-errors.js";

describe("i18n", () => {
  test("normalizes unsupported locales to the default locale", () => {
    expect(normalizeLocale("fr")).toBe("pt-BR");
    expect(normalizeLocale(null)).toBe("pt-BR");
    expect(normalizeLocale("en")).toBe("en");
  });

  test("translates shared labels for supported locales", () => {
    expect(translate("pt-BR", "common.language")).toBe("Idioma");
    expect(translate("en", "common.language")).toBe("Language");
    expect(translate("es", "common.language")).toBe("Idioma");
  });

  test("falls back safely for missing locales and keys", () => {
    expect(translate("unknown", "common.language")).toBe("Idioma");
    expect(translate("en", "common.missing")).toBe("common.missing");
  });

  test("translates the complete authentication flow", () => {
    expect(translate("pt-BR", "auth.sendCode")).toBe("Enviar código");
    expect(translate("en", "auth.signIn")).toBe("Sign in to GitScope");
    expect(translate("es", "auth.validatingSession")).toBe("Validando sesión");
    expect(translate("en", "auth.codeValidUntil", { time: "10:30 PM" })).toBe(
      "Code valid until 10:30 PM."
    );
  });

  test("maps stable authentication errors to translated messages", () => {
    expect(
      getAuthErrorTranslationKey({ code: "INVALID_EMAIL" }, "auth.errors.requestCode")
    ).toBe("auth.errors.invalidEmail");
    expect(
      getAuthErrorTranslationKey({ code: "EXPIRED_CODE" }, "auth.errors.verifyCode")
    ).toBe("auth.errors.expiredCode");
    expect(
      getAuthErrorTranslationKey({ status: 429 }, "auth.errors.requestCode")
    ).toBe("auth.errors.rateLimited");
    expect(getAuthErrorTranslationKey({}, "auth.errors.verifyCode")).toBe(
      "auth.errors.verifyCode"
    );
  });
});
