// @ts-check

/**
 * @typedef {Object} SampleProject
 * @property {string} id
 * @property {string} name
 * @property {string} owner
 * @property {string} category
 * @property {string} language
 * @property {number} stars
 * @property {number} starGrowth30d
 * @property {number} forks
 * @property {number} issues
 * @property {number} updatedDaysAgo
 * @property {number} confidence
 * @property {string} description
 * @property {string[]} topics
 * @property {string[]} signals
 * @property {string[]} commercialSignals
 * @property {string[]} risks
 */

/** @type {SampleProject[]} */
export const sampleProjects = [
  {
    id: "supportpilot",
    name: "supportpilot-ai",
    owner: "northstack",
    category: "IA para atendimento",
    language: "TypeScript",
    stars: 1840,
    starGrowth30d: 42,
    forks: 168,
    issues: 39,
    updatedDaysAgo: 2,
    confidence: 0.92,
    description:
      "Copiloto open source para suporte com triagem, agentes e base de conhecimento.",
    topics: ["customer-support", "rag", "chatbot", "helpdesk"],
    signals: [
      "README cita helpdesk e workflows de tickets",
      "issues indicam uso em times reais",
      "crescimento consistente nas ultimas 4 semanas",
    ],
    commercialSignals: [
      "problema recorrente com orcamento empresarial",
      "integracao com canais de atendimento",
      "linguagem voltada a operacao e produtividade",
    ],
    risks: [
      "mercado com varias ferramentas parecidas",
      "alto custo se depender de LLM em producao",
    ],
  },
  {
    id: "opsdeck",
    name: "opsdeck",
    owner: "traceforge",
    category: "Ferramentas para times de engenharia",
    language: "Go",
    stars: 1260,
    starGrowth30d: 31,
    forks: 114,
    issues: 23,
    updatedDaysAgo: 1,
    confidence: 0.88,
    description:
      "Painel para incidentes, deploys e observabilidade com foco em equipes pequenas.",
    topics: ["observability", "incident-response", "devops", "monitoring"],
    signals: [
      "README cobre incidentes, alertas e postmortem",
      "estrutura com api, web e docs",
      "repositorio atualizado quase diariamente",
    ],
    commercialSignals: [
      "dor clara para equipes de plataforma",
      "concorrentes fortes, mas espaco em SMB",
      "bom gancho para produto com onboarding rapido",
    ],
    risks: [
      "precisa provar diferenciacao versus incumbentes",
      "nicho pode exigir integracoes desde cedo",
    ],
  },
  {
    id: "cartpulse",
    name: "cartpulse-sync",
    owner: "tailwind-labs",
    category: "Automacao para e-commerce",
    language: "Python",
    stars: 690,
    starGrowth30d: 56,
    forks: 42,
    issues: 18,
    updatedDaysAgo: 3,
    confidence: 0.86,
    description:
      "Automacao de estoque, pedidos e campanhas para lojas Shopify e WooCommerce.",
    topics: ["shopify", "woocommerce", "inventory", "automation"],
    signals: [
      "topicos ligados a pedidos e sincronizacao",
      "crescimento de stars acelerado para tamanho atual",
      "README menciona integracoes e fluxo operacional",
    ],
    commercialSignals: [
      "dor ligada a receita e operacao",
      "sinal de nicho bem delimitado",
      "bom candidato para produto vertical",
    ],
    risks: [
      "dependencia de APIs de plataformas terceiras",
      "possivel concentracao em lojas pequenas",
    ],
  },
  {
    id: "tenantrise",
    name: "tenant-rise",
    owner: "quiet-works",
    category: "Micro-SaaS",
    language: "TypeScript",
    stars: 410,
    starGrowth30d: 22,
    forks: 27,
    issues: 11,
    updatedDaysAgo: 5,
    confidence: 0.8,
    description:
      "Starter kit multi-tenant com billing, auth e admin panel para micro-SaaS.",
    topics: ["multi-tenant", "billing", "starter-kit", "admin-panel"],
    signals: [
      "README estruturado para onboarding rapido",
      "topicos batem com stack de SaaS",
      "forks sugerem uso como base de produto",
    ],
    commercialSignals: [
      "apelo claro para founders e freelancers",
      "menor barreira de compra",
      "espaco para empacotamento e templates premium",
    ],
    risks: [
      "categoria com muitos starters no mercado",
      "diferenciacao depende de UX e suporte",
    ],
  },
  {
    id: "briefmesh",
    name: "briefmesh",
    owner: "promptlane",
    category: "IA para atendimento",
    language: "Rust",
    stars: 280,
    starGrowth30d: 67,
    forks: 18,
    issues: 9,
    updatedDaysAgo: 4,
    confidence: 0.74,
    description:
      "Agente para responder tickets com contexto de docs internas e historico de conversas.",
    topics: ["agent", "support", "knowledge-base", "automation"],
    signals: [
      "crescimento rapido apesar de base pequena",
      "README foca em eficiencia operacional",
      "uso de termos proximos a atendimento e tickets",
    ],
    commercialSignals: [
      "boa janela para monitorar cedo",
      "proposta alinhada a ROI para suporte",
    ],
    risks: [
      "projeto ainda inicial",
      "baixa evidencia de adocao fora dos maintainers",
    ],
  },
  {
    id: "sprintsignal",
    name: "sprintsignal",
    owner: "engine-room",
    category: "Ferramentas para times de engenharia",
    language: "Kotlin",
    stars: 930,
    starGrowth30d: 12,
    forks: 75,
    issues: 51,
    updatedDaysAgo: 12,
    confidence: 0.77,
    description:
      "Analitico de fluxo de engenharia com gargalos, lead time e produtividade do time.",
    topics: ["engineering-analytics", "delivery", "team-health", "metrics"],
    signals: [
      "issues mostram uso e pedidos de integracao",
      "README tem foco em lideranca tecnica",
      "crescimento moderado e sinais de maturidade",
    ],
    commercialSignals: [
      "produto voltado a gestor com poder de compra",
      "bom fit para dashboards recorrentes",
    ],
    risks: [
      "crescimento mais lento recentemente",
      "pode exigir vendas consultivas em alguns casos",
    ],
  },
  {
    id: "retailflow",
    name: "retailflow",
    owner: "market-ops",
    category: "Automacao para e-commerce",
    language: "JavaScript",
    stars: 510,
    starGrowth30d: 17,
    forks: 31,
    issues: 26,
    updatedDaysAgo: 18,
    confidence: 0.71,
    description:
      "Orquestracao de catalogo, precificacao e campanhas para operadores de marketplace.",
    topics: ["marketplace", "pricing", "catalog", "retail"],
    signals: [
      "README cobre casos de automacao comercial",
      "atividade ainda razoavel, mas menos intensa",
      "termos bem associados a operacao de varejo",
    ],
    commercialSignals: [
      "dor ligada a volume e margem",
      "bom encaixe para nicho B2B operacional",
    ],
    risks: [
      "menos tracao que os lideres da lista",
      "repositorio pode estar mais perto de ferramenta interna",
    ],
  },
  {
    id: "promptboard",
    name: "promptboard",
    owner: "studio-fold",
    category: "Micro-SaaS",
    language: "TypeScript",
    stars: 840,
    starGrowth30d: 38,
    forks: 84,
    issues: 33,
    updatedDaysAgo: 6,
    confidence: 0.83,
    description:
      "Workspace para versionar prompts, templates e fluxos para equipes pequenas.",
    topics: ["prompt-management", "workspace", "saas", "collaboration"],
    signals: [
      "README mostra positioning claro",
      "forks e stars equilibrados para kit de produto",
      "crescimento acima da media",
    ],
    commercialSignals: [
      "tem publico com urgencia e budget",
      "bom potencial para monetizacao recorrente",
    ],
    risks: [
      "mercado pode saturar rapido",
      "precisa se diferenciar para nao virar utilitario",
    ],
  },
  {
    id: "issueflare",
    name: "issueflare",
    owner: "opencanvas",
    category: "Ferramentas para times de engenharia",
    language: "Elixir",
    stars: 220,
    starGrowth30d: 8,
    forks: 16,
    issues: 5,
    updatedDaysAgo: 47,
    confidence: 0.63,
    description: "Inbox unificado para bugs, incidentes e triagem interna.",
    topics: ["incident", "bug-triage", "internal-tools"],
    signals: [
      "tema relevante para engenharia",
      "atividade caiu nas ultimas semanas",
      "README curto e pouco comercial",
    ],
    commercialSignals: ["dor legitima, mas narrativa ainda fraca"],
    risks: ["baixa atualizacao recente", "sinais insuficientes de adocao"],
  },
  {
    id: "checkoutsage",
    name: "checkoutsage",
    owner: "commerce-hq",
    category: "Automacao para e-commerce",
    language: "Ruby",
    stars: 340,
    starGrowth30d: 9,
    forks: 14,
    issues: 7,
    updatedDaysAgo: 29,
    confidence: 0.66,
    description: "Regras inteligentes para checkout, bundles e ticket medio.",
    topics: ["checkout", "conversion", "bundles", "shopify-app"],
    signals: [
      "descricao remete diretamente a conversao",
      "projeto menor e com atividade irregular",
      "README menciona experimentos de CRO",
    ],
    commercialSignals: [
      "tema ligado a aumento de receita",
      "vertical com disposicao a pagar",
    ],
    risks: [
      "sinais tecnicos ainda limitados",
      "baixo volume de comunidade",
    ],
  },
  {
    id: "replykit",
    name: "replykit",
    owner: "carestack",
    category: "IA para atendimento",
    language: "Python",
    stars: 118,
    starGrowth30d: 12,
    forks: 8,
    issues: 4,
    updatedDaysAgo: 8,
    confidence: 0.58,
    description:
      "Templates e automacoes para respostas assistidas em suporte por email.",
    topics: ["email", "support", "templates", "customer-success"],
    signals: [
      "problema claro, mas escopo ainda restrito",
      "baixo volume de comunidade",
      "README razoavel e exemplos curtos",
    ],
    commercialSignals: ["pode virar add-on ou nicho complementar"],
    risks: [
      "pouca evidencia de diferencial forte",
      "base pequena demais para apostar agora",
    ],
  },
  {
    id: "devbrief",
    name: "devbrief",
    owner: "ship-labs",
    category: "Ferramentas para times de engenharia",
    language: "TypeScript",
    stars: 1540,
    starGrowth30d: 44,
    forks: 131,
    issues: 61,
    updatedDaysAgo: 3,
    confidence: 0.9,
    description:
      "Resumo diario de PRs, incidentes e deploys para lideres de engenharia.",
    topics: ["engineering", "ai-summary", "deploys", "team-updates"],
    signals: [
      "crescimento alto com narrativa clara de ROI",
      "README excelente com capturas e casos de uso",
      "issues e discussoes com bom nivel de atividade",
    ],
    commercialSignals: [
      "dor recorrente para managers e tech leads",
      "pode vender como workflow de informacao",
      "boa chance de monetizacao por assento",
    ],
    risks: [
      "precisa manter integracoes sempre atualizadas",
      "alguns concorrentes indiretos ja existem",
    ],
  },
];
