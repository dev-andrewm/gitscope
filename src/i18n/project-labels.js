const insightKeys = {
  "Analisar esta semana": "projects.taxonomy.insights.analyze",
  Monitorar: "projects.taxonomy.insights.monitor",
  "Possivel oportunidade": "projects.taxonomy.insights.opportunity",
  "Ignorar por agora": "projects.taxonomy.insights.ignore",
};

const categoryKeys = {
  "IA / Agentes": "projects.taxonomy.categories.agents",
  "IA / Aplicacoes": "projects.taxonomy.categories.applications",
  "IA / Devtools": "projects.taxonomy.categories.devtools",
  "IA / Infra e modelos": "projects.taxonomy.categories.infrastructure",
  "IA / RAG e conhecimento": "projects.taxonomy.categories.rag",
  "Fora do nicho IA": "projects.taxonomy.categories.outsideAi",
};

export function localizeInsight(t, insight) {
  const key = insightKeys[insight];
  return key ? t(key) : insight;
}

export function localizeCategory(t, category) {
  const key = categoryKeys[category];
  return key ? t(key) : category;
}
