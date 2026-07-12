import { normalizeLocale, translate } from "../../src/i18n/i18n.jsx";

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
});
