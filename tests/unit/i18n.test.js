import { normalizeLocale, translate } from "../../src/i18n/i18n.jsx";
import { getAuthErrorTranslationKey } from "../../src/i18n/auth-errors.js";
import { dictionaries, supportedLocales } from "../../src/i18n/locales.js";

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

  test("keeps all locale dictionaries structurally aligned", () => {
    const referenceKeys = getLeafKeys(dictionaries["pt-BR"]);

    supportedLocales.forEach((locale) => {
      expect(getLeafKeys(dictionaries[locale])).toEqual(referenceKeys);
    });
  });

  test("translates dashboard presentation, stats, warnings, and method", () => {
    expect(translate("pt-BR", "dashboard.hero.eyebrow")).toBe(
      "Radar de projetos de IA"
    );
    expect(translate("en", "dashboard.stats.priorityLabel")).toBe(
      "Analyze this week"
    );
    expect(translate("es", "dashboard.banners.degradedTitle")).toBe(
      "El radar funciona en modo degradado."
    );
    expect(
      translate("en", "dashboard.stats.averageNote", {
        project: "OpenHands",
        growth: 42,
      })
    ).toBe("OpenHands leads recent growth with 42% over 30 days.");
    expect(translate("es", "dashboard.method.insights.monitorar.label")).toBe(
      "Monitorear"
    );
  });
});

function getLeafKeys(source, prefix = "") {
  return Object.entries(source)
    .flatMap(([key, value]) => {
      const nextKey = prefix ? `${prefix}.${key}` : key;
      return typeof value === "object" && value !== null
        ? getLeafKeys(value, nextKey)
        : [nextKey];
    })
    .sort();
}
