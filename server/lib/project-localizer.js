import { normalizeServerLocale } from "./i18n.js";

const controlledTranslations = {
  "sem sinais suficientes de IA no nome, topicos, descricao ou README": {
    en: "not enough AI signals in the name, topics, description, or README",
    es: "no hay suficientes señales de IA en el nombre, temas, descripción o README",
  },
  "repositorio atualizado recentemente": {
    en: "repository updated recently",
    es: "repositorio actualizado recientemente",
  },
  "crescimento recente de stars relevante": {
    en: "meaningful recent star growth",
    es: "crecimiento reciente relevante de estrellas",
  },
  "README com contexto suficiente para avaliar o produto": {
    en: "README provides enough context to evaluate the product",
    es: "el README ofrece contexto suficiente para evaluar el producto",
  },
  "agentes e copilotos ainda tem forte demanda no mercado": {
    en: "agents and copilots still have strong market demand",
    es: "los agentes y copilotos todavía tienen una fuerte demanda",
  },
  "bom potencial para produto com automacao de fluxo real": {
    en: "good product potential through real workflow automation",
    es: "buen potencial de producto con automatización de flujos reales",
  },
  "categoria com espaco para verticalizacao por nicho": {
    en: "category has room for niche-specific products",
    es: "categoría con espacio para verticalización por nicho",
  },
  "RAG costuma estar ligado a casos de uso empresariais concretos": {
    en: "RAG is often tied to concrete business use cases",
    es: "RAG suele estar vinculado a casos de uso empresariales concretos",
  },
  "boa chance de vender para suporte, ops ou conhecimento interno": {
    en: "good potential for support, operations, or internal knowledge use cases",
    es: "buen potencial para soporte, operaciones o conocimiento interno",
  },
  "nicho com dor clara em busca e contexto": {
    en: "niche with a clear search and context problem",
    es: "nicho con una necesidad clara de búsqueda y contexto",
  },
  "ferramentas para construir IA tendem a vender bem para times tecnicos": {
    en: "AI development tools tend to sell well to technical teams",
    es: "las herramientas para crear IA suelen venderse bien a equipos técnicos",
  },
  "tem apelo B2B com maior ticket medio": {
    en: "has B2B appeal with a higher average contract value",
    es: "tiene atractivo B2B con un ticket medio más alto",
  },
  "boa chance de monetizacao recorrente por time ou volume": {
    en: "good potential for recurring team- or usage-based revenue",
    es: "buen potencial de ingresos recurrentes por equipo o volumen",
  },
  "infra de IA conversa bem com dores de custo e performance": {
    en: "AI infrastructure directly addresses cost and performance problems",
    es: "la infraestructura de IA responde a problemas de coste y rendimiento",
  },
  "bom potencial em nichos tecnicos e enterprise": {
    en: "good potential in technical and enterprise niches",
    es: "buen potencial en nichos técnicos y empresariales",
  },
  "categoria com valor claro quando resolve throughput ou custo": {
    en: "category delivers clear value when it improves throughput or cost",
    es: "categoría con valor claro cuando mejora el rendimiento o el coste",
  },
  "aplicacoes verticais de IA sao mais faceis de transformar em produto": {
    en: "vertical AI applications are easier to turn into products",
    es: "las aplicaciones verticales de IA son más fáciles de convertir en productos",
  },
  "mais proximidade de problema real e budget definido": {
    en: "closer to a real problem with an established budget",
    es: "más cerca de un problema real y un presupuesto definido",
  },
  "melhor caminho para validar distribuicao e monetizacao cedo": {
    en: "better path to validate distribution and monetization early",
    es: "mejor camino para validar pronto la distribución y monetización",
  },
  "crescimento recente sugere interesse ou boa distribuicao": {
    en: "recent growth suggests interest or effective distribution",
    es: "el crecimiento reciente sugiere interés o buena distribución",
  },
  "volume atual de stars melhora a leitura de validacao inicial": {
    en: "current star count strengthens the initial validation signal",
    es: "el volumen actual de estrellas refuerza la señal de validación inicial",
  },
  "mercado muito barulhento e com bastante hype": {
    en: "very noisy market with substantial hype",
    es: "mercado muy ruidoso y con mucho hype",
  },
  "muita solucao parece demo sem distribuicao real": {
    en: "many solutions look like demos without real distribution",
    es: "muchas soluciones parecen demos sin distribución real",
  },
  "muitos projetos sao wrappers parecidos em cima dos mesmos blocos": {
    en: "many projects are similar wrappers around the same building blocks",
    es: "muchos proyectos son wrappers similares sobre los mismos componentes",
  },
  "diferenciacao pode depender de integracao e dados proprietarios": {
    en: "differentiation may depend on integrations and proprietary data",
    es: "la diferenciación puede depender de integraciones y datos propios",
  },
  "categoria muda rapido junto com o ecossistema de modelos": {
    en: "category changes quickly with the model ecosystem",
    es: "la categoría cambia rápidamente con el ecosistema de modelos",
  },
  "dependencia de integracoes e ergonomia para ganhar mercado": {
    en: "market adoption depends on integrations and usability",
    es: "la adopción depende de las integraciones y la facilidad de uso",
  },
  "implementacao e go-to-market costumam ser mais complexos": {
    en: "implementation and go-to-market are usually more complex",
    es: "la implementación y la salida al mercado suelen ser más complejas",
  },
  "concorrencia forte de projetos open source muito maduros": {
    en: "strong competition from mature open-source projects",
    es: "fuerte competencia de proyectos open source muy maduros",
  },
  "muita concorrencia indireta de SaaS ja estabelecidos": {
    en: "substantial indirect competition from established SaaS products",
    es: "mucha competencia indirecta de productos SaaS consolidados",
  },
  "qualidade percebida depende muito do output do modelo": {
    en: "perceived quality depends heavily on model output",
    es: "la calidad percibida depende mucho del resultado del modelo",
  },
  "atividade recente abaixo do ideal para uma aposta de curto prazo": {
    en: "recent activity is below ideal for a short-term bet",
    es: "la actividad reciente está por debajo de lo ideal a corto plazo",
  },
  "volume de comunidade ainda pequeno para conclusoes fortes": {
    en: "community is still too small for strong conclusions",
    es: "la comunidad todavía es pequeña para obtener conclusiones sólidas",
  },
  "projeto fora do nicho atual do produto": {
    en: "project is outside the product's current niche",
    es: "el proyecto está fuera del nicho actual del producto",
  },
  "repositorio fora do nicho de IA": {
    en: "repository is outside the AI niche",
    es: "el repositorio está fuera del nicho de IA",
  },
};

const insightNotes = {
  "Analisar esta semana": {
    "pt-BR": "Sinais fortes de problema real, tração e atividade recente.",
    en: "Strong signals of a real problem, traction, and recent activity.",
    es: "Señales fuertes de un problema real, tracción y actividad reciente.",
  },
  "Possivel oportunidade": {
    "pt-BR": "Projeto ainda inicial, mas com aceleração suficiente para entrar no radar.",
    en: "Early-stage project with enough acceleration to enter the radar.",
    es: "Proyecto aún inicial, pero con aceleración suficiente para entrar en el radar.",
  },
  "Ignorar por agora": {
    "pt-BR": "Atividade insuficiente ou sinais fracos para priorizar neste momento.",
    en: "Insufficient activity or weak signals to prioritize right now.",
    es: "Actividad insuficiente o señales débiles para priorizarlo ahora.",
  },
  Monitorar: {
    "pt-BR": "Vale acompanhar a evolução e reavaliar quando surgirem novos sinais.",
    en: "Worth monitoring and reassessing when new signals emerge.",
    es: "Vale la pena monitorearlo y reevaluarlo cuando surjan nuevas señales.",
  },
};

const freshnessTranslations = {
  "Ainda nao existe sincronizacao concluida no banco.": {
    en: "No completed database synchronization exists yet.",
    es: "Todavía no existe una sincronización completada en la base.",
  },
  "Modo de amostra local ativo.": {
    en: "Local sample mode is active.",
    es: "El modo de muestra local está activo.",
  },
  "Ultima sincronizacao falhou. Exibindo os dados locais mais recentes disponiveis.": {
    en: "The latest sync failed. Showing the most recent local data available.",
    es: "La última sincronización falló. Mostrando los datos locales más recientes.",
  },
  "Sincronizacao parcial. Parte do radar pode estar desatualizada.": {
    en: "Partial synchronization. Some radar data may be outdated.",
    es: "Sincronización parcial. Parte del radar puede estar desactualizada.",
  },
  "Sincronizacao em andamento. Os dados atuais continuam disponiveis.": {
    en: "Synchronization in progress. Current data remains available.",
    es: "Sincronización en curso. Los datos actuales siguen disponibles.",
  },
  "Radar atualizado a partir do banco local.": {
    en: "Radar updated from the local database.",
    es: "Radar actualizado desde la base local.",
  },
};

export function localizeProjectResponse(payload, locale) {
  if (!payload) {
    return payload;
  }

  const normalizedLocale = normalizeServerLocale(locale);
  if (Array.isArray(payload.items)) {
    return {
      ...payload,
      items: payload.items.map((project) => localizeProject(project, normalizedLocale)),
      freshness: localizeFreshness(payload.freshness, normalizedLocale),
    };
  }

  if (payload.metrics && payload.repo_name) {
    return localizeProject(payload, normalizedLocale);
  }

  return {
    ...payload,
    freshness: localizeFreshness(payload.freshness, normalizedLocale),
  };
}

function localizeProject(project, locale) {
  return {
    ...project,
    reasons: localizeList(project.reasons, locale),
    signals: localizeList(project.signals, locale),
    commercial_signals: localizeList(project.commercial_signals, locale),
    risks: localizeList(project.risks, locale),
    insight_note: insightNotes[project.insight]?.[locale] || project.insight_note,
    freshness: localizeFreshness(project.freshness, locale),
  };
}

function localizeList(values = [], locale) {
  return Array.isArray(values)
    ? values.map((value) => localizeControlledText(value, locale))
    : [];
}

function localizeControlledText(value, locale) {
  if (locale === "pt-BR") {
    return value;
  }

  if (value.startsWith("sinal de IA: ")) {
    const prefix = locale === "en" ? "AI signal: " : "señal de IA: ";
    return `${prefix}${value.slice("sinal de IA: ".length)}`;
  }

  if (value.startsWith("keyword de categoria: ")) {
    const prefix = locale === "en" ? "category keyword: " : "palabra clave de categoría: ";
    return `${prefix}${value.slice("keyword de categoria: ".length)}`;
  }

  return controlledTranslations[value]?.[locale] || value;
}

function localizeFreshness(freshness, locale) {
  if (!freshness?.message || locale === "pt-BR") {
    return freshness;
  }

  return {
    ...freshness,
    message: freshnessTranslations[freshness.message]?.[locale] || freshness.message,
  };
}
