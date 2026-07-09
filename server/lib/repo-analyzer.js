function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

const AI_SIGNAL_KEYWORDS = [
  "ai",
  "artificial intelligence",
  "llm",
  "llms",
  "gpt",
  "genai",
  "generative ai",
  "machine learning",
  "ml",
  "neural",
  "transformer",
  "inference",
  "embedding",
  "embeddings",
  "vector database",
  "vector search",
  "semantic search",
  "rag",
  "retrieval augmented generation",
  "assistant",
  "copilot",
  "prompt",
  "prompts",
  "evals",
  "evaluation",
  "fine-tuning",
  "finetuning",
  "openai",
  "anthropic",
  "claude",
  "gemini",
  "mistral",
  "langchain",
  "langgraph",
  "llamaindex",
  "ollama",
  "vllm",
  "llama.cpp",
  "diffusion",
  "computer vision",
  "voice ai",
  "speech-to-text",
  "text-to-speech",
  "transcription",
];

const CATEGORY_RULES = [
  {
    category: "IA / Agentes",
    keywords: [
      "agent",
      "agents",
      "multi-agent",
      "autonomous agent",
      "assistant",
      "copilot",
      "workflow agent",
      "task automation",
      "orchestrator",
    ],
    commercialSignals: [
      "agentes e copilotos ainda tem forte demanda no mercado",
      "bom potencial para produto com automacao de fluxo real",
      "categoria com espaco para verticalizacao por nicho",
    ],
    risks: [
      "mercado muito barulhento e com bastante hype",
      "muita solucao parece demo sem distribuicao real",
    ],
  },
  {
    category: "IA / RAG e conhecimento",
    keywords: [
      "rag",
      "retrieval augmented generation",
      "vector database",
      "vector search",
      "semantic search",
      "embeddings",
      "knowledge base",
      "retrieval",
      "context engineering",
    ],
    commercialSignals: [
      "RAG costuma estar ligado a casos de uso empresariais concretos",
      "boa chance de vender para suporte, ops ou conhecimento interno",
      "nicho com dor clara em busca e contexto",
    ],
    risks: [
      "muitos projetos sao wrappers parecidos em cima dos mesmos blocos",
      "diferenciacao pode depender de integracao e dados proprietarios",
    ],
  },
  {
    category: "IA / Devtools",
    keywords: [
      "prompt management",
      "prompt versioning",
      "evals",
      "tracing",
      "guardrails",
      "llmops",
      "inference gateway",
      "model gateway",
      "observability for llm",
      "mcp",
      "tool calling",
    ],
    commercialSignals: [
      "ferramentas para construir IA tendem a vender bem para times tecnicos",
      "tem apelo B2B com maior ticket medio",
      "boa chance de monetizacao recorrente por time ou volume",
    ],
    risks: [
      "categoria muda rapido junto com o ecossistema de modelos",
      "dependencia de integracoes e ergonomia para ganhar mercado",
    ],
  },
  {
    category: "IA / Infra e modelos",
    keywords: [
      "inference",
      "model serving",
      "serving",
      "quantization",
      "checkpoint",
      "finetuning",
      "fine-tuning",
      "gpu",
      "llm runtime",
      "vllm",
      "ollama",
      "llama.cpp",
      "diffusion model",
    ],
    commercialSignals: [
      "infra de IA conversa bem com dores de custo e performance",
      "bom potencial em nichos tecnicos e enterprise",
      "categoria com valor claro quando resolve throughput ou custo",
    ],
    risks: [
      "implementacao e go-to-market costumam ser mais complexos",
      "concorrencia forte de projetos open source muito maduros",
    ],
  },
  {
    category: "IA / Aplicacoes",
    keywords: [
      "ai support",
      "ai sales",
      "ai commerce",
      "ai assistant",
      "chatbot",
      "support automation",
      "voice ai",
      "transcription",
      "image generation",
      "content generation",
    ],
    commercialSignals: [
      "aplicacoes verticais de IA sao mais faceis de transformar em produto",
      "mais proximidade de problema real e budget definido",
      "melhor caminho para validar distribuicao e monetizacao cedo",
    ],
    risks: [
      "muita concorrencia indireta de SaaS ja estabelecidos",
      "qualidade percebida depende muito do output do modelo",
    ],
  },
];

function collectMatches(haystack, keywords) {
  return keywords.filter((keyword) => hasKeywordMatch(haystack, keyword));
}

function uniqueList(values, limit = 5) {
  return Array.from(new Set(values)).slice(0, limit);
}

function buildHaystack(repository) {
  return [
    repository.repoName,
    repository.fullName,
    repository.description,
    repository.language,
    ...(repository.topics || []),
    repository.readmeText || "",
  ]
    .join(" ")
    .toLowerCase();
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function hasKeywordMatch(haystack, keyword) {
  const pattern = escapeRegex(keyword.toLowerCase()).replace(/\\ /g, "\\s+");
  const regex = new RegExp(`(^|[^a-z0-9])${pattern}($|[^a-z0-9])`, "i");
  return regex.test(haystack);
}

export function analyzeRepository(repository) {
  const haystack = buildHaystack(repository);
  const aiSignals = collectMatches(haystack, AI_SIGNAL_KEYWORDS);
  const rankedRules = CATEGORY_RULES.map((rule) => ({
    ...rule,
    matches: collectMatches(haystack, rule.keywords),
  })).sort((left, right) => right.matches.length - left.matches.length);

  const topRule = rankedRules[0];
  const isAiRelated = aiSignals.length > 0 || topRule.matches.length >= 2;

  if (!isAiRelated) {
    return {
      isAiRelated: false,
      category: "Fora do nicho IA",
      confidence: 0.22,
      reasons: ["sem sinais suficientes de IA no nome, topicos, descricao ou README"],
      commercialSignals: [],
      risks: ["projeto fora do nicho atual do produto"],
    };
  }

  const chosen = topRule.matches.length ? topRule : { ...CATEGORY_RULES[4], matches: [] };
  const confidence = clamp(0.58 + aiSignals.length * 0.035 + chosen.matches.length * 0.08, 0.58, 0.96);
  const reasons = [
    ...uniqueList(aiSignals).slice(0, 2).map((keyword) => `sinal de IA: ${keyword}`),
    ...uniqueList(chosen.matches).slice(0, 3).map((keyword) => `keyword de categoria: ${keyword}`),
  ];

  if (repository.updatedDaysAgo <= 7) {
    reasons.push("repositorio atualizado recentemente");
  }
  if (repository.growth30d >= 20) {
    reasons.push("crescimento recente de stars relevante");
  }
  if ((repository.readmeText || "").length > 400) {
    reasons.push("README com contexto suficiente para avaliar o produto");
  }

  const commercialSignals = [...chosen.commercialSignals];
  if (repository.growth30d >= 35) {
    commercialSignals.push("crescimento recente sugere interesse ou boa distribuicao");
  }
  if (repository.starsCount >= 500) {
    commercialSignals.push("volume atual de stars melhora a leitura de validacao inicial");
  }

  const risks = [...chosen.risks];
  if (repository.updatedDaysAgo > 21) {
    risks.push("atividade recente abaixo do ideal para uma aposta de curto prazo");
  }
  if (repository.starsCount < 150) {
    risks.push("volume de comunidade ainda pequeno para conclusoes fortes");
  }

  return {
    isAiRelated: true,
    category: chosen.category,
    confidence: Number(confidence.toFixed(2)),
    reasons: uniqueList(reasons, 5),
    commercialSignals: uniqueList(commercialSignals, 4),
    risks: uniqueList(risks, 4),
  };
}

export function scoreRepository(repository, analysis) {
  if (!analysis.isAiRelated) {
    return {
      traction: 0,
      activity: 0,
      clarity: 0,
      commercial: 0,
      total: 0,
      insight: "Ignorar por agora",
      reasons: ["repositorio fora do nicho de IA"],
    };
  }

  const traction = clamp(
    Math.round(Math.log10(repository.starsCount + 10) * 34 * 0.65 + repository.growth30d * 0.55),
    18,
    100
  );
  const activity = clamp(
    Math.round((100 - repository.updatedDaysAgo * 2.2) * 0.65 + repository.issuesCount * 0.9),
    12,
    100
  );
  const clarity = clamp(
    Math.round(analysis.confidence * 100 * 0.65 + analysis.reasons.length * 9),
    35,
    100
  );
  const commercial = clamp(
    Math.round(
      analysis.commercialSignals.length * 17 +
        analysis.confidence * 18 +
        Math.min(repository.growth30d, 40) * 0.45
    ),
    30,
    100
  );
  const total = Math.round(
    traction * 0.3 + activity * 0.25 + clarity * 0.2 + commercial * 0.25
  );

  let insight = "Monitorar";
  if (total >= 78 && commercial >= 70 && repository.updatedDaysAgo <= 7) {
    insight = "Analisar esta semana";
  } else if (repository.growth30d >= 35 && total >= 68) {
    insight = "Possivel oportunidade";
  } else if (repository.updatedDaysAgo > 30 || activity < 45) {
    insight = "Ignorar por agora";
  }

  return {
    traction,
    activity,
    clarity,
    commercial,
    total,
    insight,
    reasons: uniqueList(
      [...analysis.reasons, ...analysis.commercialSignals.slice(0, 2)],
      5
    ),
  };
}
