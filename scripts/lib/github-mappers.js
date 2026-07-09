export function mapGitHubRepositoryToAnalysisInput(repository, readmeText = "", growth30d = 0) {
  return {
    repoName: repository.name,
    fullName: repository.full_name,
    description: repository.description || "",
    language: repository.language || "",
    topics: repository.topics || [],
    readmeText,
    starsCount: repository.stargazers_count,
    forksCount: repository.forks_count,
    issuesCount: repository.open_issues_count,
    growth30d,
    updatedDaysAgo: daysBetween(repository.updated_at),
  };
}

export function mapGitHubRepositoryToRepositoryRecord(repository) {
  return {
    projectKey: slugifyProjectKey(repository.full_name),
    githubId: repository.id,
    fullName: repository.full_name,
    ownerLogin: repository.owner.login,
    repoName: repository.name,
    htmlUrl: repository.html_url,
    description: repository.description || null,
    language: repository.language || null,
    topics: repository.topics || [],
    defaultBranch: repository.default_branch,
    starsCount: repository.stargazers_count,
    forksCount: repository.forks_count,
    openIssuesCount: repository.open_issues_count,
    watchersCount: repository.watchers_count,
    subscribersCount: repository.subscribers_count ?? null,
    sizeKb: repository.size,
    createdAtGitHub: repository.created_at,
    updatedAtGitHub: repository.updated_at,
    pushedAtGitHub: repository.pushed_at || null,
    archived: repository.archived,
    fork: repository.fork,
  };
}

export function mapGitHubRepositoryToSnapshotRecord(repositoryId, repository) {
  return {
    repositoryId,
    snapshotDate: currentSnapshotDate(),
    starsCount: repository.stargazers_count,
    forksCount: repository.forks_count,
    openIssuesCount: repository.open_issues_count,
    watchersCount: repository.watchers_count,
    pushedAtGitHub: repository.pushed_at || null,
  };
}

export function mapAnalysisToClassificationRecord(repositoryId, analysis, classifierVersion) {
  return {
    repositoryId,
    category: analysis.category,
    confidence: analysis.confidence,
    reasons: analysis.reasons,
    classifierVersion,
  };
}

export function mapScoreToScoreRecord(repositoryId, score, analysis, scoringVersion) {
  return {
    repositoryId,
    tractionScore: score.traction,
    activityScore: score.activity,
    clarityScore: score.clarity,
    commercialScore: score.commercial,
    totalScore: score.total,
    insight: score.insight,
    insightNote: insightNoteFor(score.insight),
    scoreReasons: score.reasons,
    commercialSignals: analysis.commercialSignals,
    riskFlags: analysis.risks,
    scoringVersion,
  };
}

export function insightNoteFor(insight) {
  switch (insight) {
    case "Analisar esta semana":
      return "Sinais fortes de problema real, tracao e atividade recente.";
    case "Possivel oportunidade":
      return "Projeto ainda cedo, mas com aceleracao suficiente para entrar no radar.";
    case "Ignorar por agora":
      return "Atividade insuficiente ou sinais fracos para priorizar neste momento.";
    default:
      return "Vale acompanhar a evolucao e reavaliar quando novos sinais surgirem.";
  }
}

function slugifyProjectKey(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

function daysBetween(dateLike) {
  const target = new Date(dateLike);
  const diff = Date.now() - target.getTime();
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
}

function currentSnapshotDate(now = new Date()) {
  return now.toISOString().slice(0, 10);
}
