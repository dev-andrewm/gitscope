import { sampleProjects } from "../../shared/sampleProjects.js";
import { analyzeRepository, scoreRepository } from "./repo-analyzer.js";

const REFERENCE_DATE = new Date("2026-03-31T00:00:00.000Z");

function isoDaysAgo(daysAgo) {
  const date = new Date(REFERENCE_DATE);
  date.setUTCDate(date.getUTCDate() - daysAgo);
  return date.toISOString();
}

function buildProject(project, watchlist = new Set()) {
  const analysis = analyzeRepository({
    repoName: project.name,
    fullName: `${project.owner}/${project.name}`,
    description: project.description,
    language: project.language,
    topics: project.topics || [],
    readmeText: [
      `# ${project.name}`,
      project.description,
      ...(project.signals || []),
      ...(project.commercialSignals || []),
    ].join("\n"),
    starsCount: project.stars,
    forksCount: project.forks,
    issuesCount: project.issues,
    growth30d: project.starGrowth30d,
    updatedDaysAgo: project.updatedDaysAgo,
  });
  if (!analysis.isAiRelated) {
    return null;
  }

  const score = scoreRepository(
    {
      starsCount: project.stars,
      forksCount: project.forks,
      issuesCount: project.issues,
      growth30d: project.starGrowth30d,
      updatedDaysAgo: project.updatedDaysAgo,
    },
    analysis
  );
  const insightTone =
    score.insight === "Analisar esta semana"
      ? "analisar"
      : score.insight === "Possivel oportunidade"
        ? "oportunidade"
        : score.insight === "Ignorar por agora"
          ? "ignorar"
          : "monitorar";

  return {
    id: project.id,
    github_id: Math.abs(
      [...project.id].reduce((sum, char) => sum * 31 + char.charCodeAt(0), 7)
    ),
    repo_name: project.name,
    owner_login: project.owner,
    full_name: `${project.owner}/${project.name}`,
    html_url: `https://github.com/${project.owner}/${project.name}`,
    description: project.description,
    language: project.language,
    topics: project.topics,
    stars_count: project.stars,
    forks_count: project.forks,
    open_issues_count: project.issues,
    growth_7d: Math.max(1, Math.round(project.starGrowth30d * 0.35)),
    growth_30d: project.starGrowth30d,
    updated_days_ago: project.updatedDaysAgo,
    updated_at_github: isoDaysAgo(project.updatedDaysAgo),
    category: analysis.category,
    confidence: Number(analysis.confidence.toFixed(2)),
    insight: score.insight,
    insight_tone: insightTone,
    insight_note:
      score.insight === "Analisar esta semana"
        ? "Sinais fortes de problema real, tracao e atividade recente."
        : score.insight === "Possivel oportunidade"
          ? "Projeto ainda cedo, mas com aceleracao suficiente para entrar no radar."
          : score.insight === "Ignorar por agora"
            ? "Atividade insuficiente ou sinais fracos para priorizar neste momento."
            : "Vale acompanhar a evolucao e reavaliar quando novos sinais surgirem.",
    metrics: {
      traction: score.traction,
      activity: score.activity,
      clarity: score.clarity,
      commercial: score.commercial,
      score: score.total,
    },
    reasons: analysis.reasons,
    signals: analysis.reasons,
    commercial_signals: analysis.commercialSignals,
    risks: analysis.risks,
    readme_excerpt: [
      `# ${project.name}`,
      project.description,
      `Topicos: ${project.topics.join(", ")}`,
      `Sinais detectados: ${project.signals.join("; ")}`,
    ].join("\n\n"),
    saved: watchlist.has(project.id),
  };
}

export function listProjects(filters = {}, watchlist = new Set()) {
  const page = Math.max(1, Number(filters.page) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(filters.page_size) || 20));
  const minScore = Number(filters.min_score) || 0;
  const search = String(filters.search || "").trim().toLowerCase();

  const items = sampleProjects
    .map((project) => buildProject(project, watchlist))
    .filter(Boolean)
    .filter((project) => {
      if (filters.category && filters.category !== "all" && project.category !== filters.category) {
        return false;
      }

      if (filters.insight && filters.insight !== "all" && project.insight !== filters.insight) {
        return false;
      }

      if (filters.language && filters.language !== "all" && project.language !== filters.language) {
        return false;
      }

      if (filters.watchlist_only === "true" && !project.saved) {
        return false;
      }

      if (project.metrics.score < minScore) {
        return false;
      }

      if (!search) {
        return true;
      }

      const haystack = [
        project.repo_name,
        project.owner_login,
        project.description,
        project.category,
        project.language,
        ...project.topics,
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(search);
    })
    .sort((left, right) => {
      switch (filters.sort) {
        case "growth":
          return right.growth_30d - left.growth_30d;
        case "stars":
          return right.stars_count - left.stars_count;
        case "recent":
          return left.updated_days_ago - right.updated_days_ago;
        case "score":
        default:
          return right.metrics.score - left.metrics.score;
      }
    });

  const start = (page - 1) * pageSize;
  const pagedItems = items.slice(start, start + pageSize);

  return {
    items: pagedItems,
    page,
    page_size: pageSize,
    total: items.length,
    available_filters: {
      categories: [...new Set(items.map((project) => project.category))],
      insights: [...new Set(items.map((project) => project.insight))],
      languages: [...new Set(items.map((project) => project.language))],
    },
  };
}

export function getProjectById(projectId, watchlist = new Set()) {
  const project = sampleProjects.find((item) => item.id === projectId);
  return project ? buildProject(project, watchlist) : null;
}

export function getStats(watchlist = new Set()) {
  const enriched = sampleProjects
    .map((project) => buildProject(project, watchlist))
    .filter(Boolean);
  const total = enriched.length;
  const highPriority = enriched.filter((project) => project.insight === "Analisar esta semana").length;
  const opportunities = enriched.filter((project) => project.insight === "Possivel oportunidade").length;
  const averageScore = Math.round(
    total ? enriched.reduce((sum, project) => sum + project.metrics.score, 0) / total : 0
  );
  const fastest = [...enriched].sort((left, right) => right.growth_30d - left.growth_30d)[0];

  return {
    repositories_total: total,
    high_priority_total: highPriority,
    opportunities_total: opportunities,
    average_score: averageScore,
    fastest_growing: {
      full_name: fastest?.full_name || "Sem dados",
      growth_30d: fastest?.growth_30d || 0,
    },
    watchlist_total: watchlist.size,
  };
}
