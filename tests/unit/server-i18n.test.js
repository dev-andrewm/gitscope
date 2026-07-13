import { buildLoginEmail } from "../../server/lib/email-client.js";
import {
  normalizeServerLocale,
  serverT,
} from "../../server/lib/i18n.js";
import { localizeProjectResponse } from "../../server/lib/project-localizer.js";

describe("server internationalization", () => {
  test("normalizes browser language headers", () => {
    expect(normalizeServerLocale("en-US,en;q=0.9")).toBe("en");
    expect(normalizeServerLocale("es-ES")).toBe("es");
    expect(normalizeServerLocale("pt-PT")).toBe("pt-BR");
    expect(normalizeServerLocale("fr-FR")).toBe("pt-BR");
  });

  test("translates API errors with interpolation", () => {
    expect(serverT("en", "errors.unknownFilter", { filter: "invalid" })).toBe(
      "Unknown filter: invalid"
    );
    expect(serverT("es", "errors.authenticationRequired")).toBe(
      "Autenticación obligatoria."
    );
  });

  test("builds localized login emails", () => {
    const expiresAt = "2026-07-13T15:30:00.000Z";
    const english = buildLoginEmail({ code: "123456", expiresAt, locale: "en" });
    const spanish = buildLoginEmail({ code: "654321", expiresAt, locale: "es" });

    expect(english.subject).toBe("Your GitScope access code");
    expect(english.text).toContain("123456");
    expect(english.html).toContain("Use the code below");
    expect(spanish.subject).toBe("Tu código de acceso a GitScope");
    expect(spanish.text).toContain("654321");
    expect(spanish.html).toContain("Usa el código");
  });

  test("localizes controlled project analysis without changing canonical fields", () => {
    const response = localizeProjectResponse(
      {
        items: [
          {
            repo_name: "OpenHands",
            category: "IA / Agentes",
            insight: "Monitorar",
            metrics: { score: 70 },
            reasons: ["repositorio atualizado recentemente"],
            signals: ["sinal de IA: llm"],
            commercial_signals: [
              "agentes e copilotos ainda tem forte demanda no mercado",
            ],
            risks: ["mercado muito barulhento e com bastante hype"],
            insight_note: "Vale acompanhar a evolucao e revisar depois.",
          },
        ],
        freshness: {
          message: "Radar atualizado a partir do banco local.",
        },
      },
      "en"
    );

    expect(response.items[0]).toMatchObject({
      category: "IA / Agentes",
      insight: "Monitorar",
      reasons: ["repository updated recently"],
      signals: ["AI signal: llm"],
      insight_note: "Worth monitoring and reassessing when new signals emerge.",
    });
    expect(response.items[0].commercial_signals[0]).toContain("market demand");
    expect(response.items[0].risks[0]).toContain("noisy market");
    expect(response.freshness.message).toBe("Radar updated from the local database.");
  });
});
