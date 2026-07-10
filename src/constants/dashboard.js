export const pageSizeOptions = [10, 20, 50];

export const insightRules = [
  {
    insight: "Analisar esta semana",
    tone: "analisar",
    criteria: "Score total >= 78, comercial >= 70 e atualizado nos ultimos 7 dias.",
    summary: "Projeto forte, quente e com sinal comercial claro.",
  },
  {
    insight: "Monitorar",
    tone: "monitorar",
    criteria: "Estado padrao quando o repositorio nao dispara nenhuma regra extrema.",
    summary: "Vale acompanhar, mas ainda sem urgencia de analise.",
  },
  {
    insight: "Possivel oportunidade",
    tone: "oportunidade",
    criteria: "Crescimento em 30 dias >= 35 e score total >= 68.",
    summary: "Projeto acelerando e merecendo entrar no radar.",
  },
  {
    insight: "Ignorar por agora",
    tone: "ignorar",
    criteria: "Mais de 30 dias sem update ou atividade < 45.",
    summary: "Frio demais para priorizacao de curto prazo.",
  },
];
