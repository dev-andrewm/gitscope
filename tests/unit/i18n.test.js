import {
  applyLocaleToEnvironment,
  normalizeLocale,
  resolveInitialLocale,
  translate,
} from "../../src/i18n/i18n.jsx";
import { getAuthErrorTranslationKey } from "../../src/i18n/auth-errors.js";
import { dictionaries, supportedLocales } from "../../src/i18n/locales.js";
import {
  localizeCategory,
  localizeInsight,
} from "../../src/i18n/project-labels.js";
import { formatCompact } from "../../src/utils/formatters.js";

describe("i18n", () => {
  test("normalizes unsupported locales to the default locale", () => {
    expect(normalizeLocale("fr")).toBe("pt-BR");
    expect(normalizeLocale(null)).toBe("pt-BR");
    expect(normalizeLocale("en")).toBe("en");
    expect(normalizeLocale("en-US")).toBe("en");
    expect(normalizeLocale("es-MX")).toBe("es");
  });

  test("resolves stored and browser language preferences in priority order", () => {
    expect(resolveInitialLocale("es", ["en-US"])).toBe("es");
    expect(resolveInitialLocale(null, ["fr-FR", "en-US"])).toBe("en");
    expect(resolveInitialLocale("unsupported", ["es-ES"])).toBe("es");
    expect(resolveInitialLocale(null, ["fr-FR"])).toBe("pt-BR");
  });

  test("synchronizes document metadata and safely persists the locale", () => {
    const description = { setAttribute: vi.fn() };
    const documentRef = {
      documentElement: { lang: "pt-BR" },
      title: "",
      querySelector: vi.fn().mockReturnValue(description),
    };
    const storage = { setItem: vi.fn() };

    applyLocaleToEnvironment("en-US", { documentRef, storage });

    expect(documentRef.documentElement.lang).toBe("en");
    expect(documentRef.title).toBe("GitScope | AI project radar");
    expect(description.setAttribute).toHaveBeenCalledWith(
      "content",
      "Discover and track growing artificial intelligence projects on GitHub."
    );
    expect(storage.setItem).toHaveBeenCalledWith("gitscope.locale", "en");
  });

  test("keeps locale synchronization working when browser storage is blocked", () => {
    const documentRef = {
      documentElement: { lang: "pt-BR" },
      title: "",
      querySelector: vi.fn().mockReturnValue(null),
    };
    const storage = {
      setItem() {
        throw new Error("storage blocked");
      },
    };

    expect(() =>
      applyLocaleToEnvironment("es", { documentRef, storage })
    ).not.toThrow();
    expect(documentRef.documentElement.lang).toBe("es");
    expect(documentRef.title).toBe("GitScope | Radar de proyectos de IA");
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

  test("localizes canonical project taxonomies without changing unknown values", () => {
    const english = (key, params) => translate("en", key, params);
    const spanish = (key, params) => translate("es", key, params);

    expect(localizeInsight(english, "Analisar esta semana")).toBe(
      "Analyze this week"
    );
    expect(localizeCategory(spanish, "IA / Devtools")).toBe(
      "IA / Herramientas de desarrollo"
    );
    expect(localizeCategory(english, "Custom category")).toBe("Custom category");
  });

  test("translates project controls and formats compact numbers by locale", () => {
    expect(translate("en", "projects.pagination.status", {
      page: 2,
      totalPages: 8,
    })).toBe("Page 2 of 8");
    expect(translate("es", "projects.detail.saveWatchlist")).toBe(
      "Guardar en la watchlist"
    );
    expect(formatCompact(1200, "en")).toBe("1.2K");
    expect(formatCompact(1200, "pt-BR").replace(/\s/g, " ")).toBe("1,2 mil");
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
