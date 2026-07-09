import { analyzeRepository, scoreRepository } from "../server/lib/repo-analyzer.js";
import { isDatabaseConfigured, isGitHubConfigured } from "../server/lib/config.js";
import { withTransaction } from "../server/lib/db.js";
import {
  fetchReadme,
  fetchRepository,
  searchRepositories,
} from "../server/lib/github-client.js";

const DEFAULT_QUERY =
  "archived:false stars:>50 (topic:ai OR topic:llm OR topic:agent OR topic:machine-learning OR topic:artificial-intelligence)";

const QUERY_SETS = {
  "ai-broad": [
    "archived:false stars:>100 topic:llm",
    "archived:false stars:>100 topic:ai",
    "archived:false stars:>100 topic:agents",
    "archived:false stars:>100 topic:machine-learning",
    "archived:false stars:>100 topic:artificial-intelligence",
    "archived:false stars:>100 topic:generative-ai",
    "archived:false stars:>75 topic:rag",
    "archived:false stars:>75 topic:mcp",
    "archived:false stars:>100 \"openai\" in:name,description,readme",
    "archived:false stars:>100 \"anthropic\" in:name,description,readme",
    "archived:false stars:>100 \"agent\" in:name,description,readme",
    "archived:false stars:>100 \"inference\" in:name,description,readme",
  ],
};

function parseArgs(argv) {
  const options = {
    queries: [],
    pageCount: 1,
    perPage: 10,
    includeReadme: true,
    delayMs: 0,
  };

  argv.forEach((arg) => {
    if (arg.startsWith("--query=")) {
      options.queries.push(arg.slice("--query=".length));
    } else if (arg.startsWith("--query-set=")) {
      const querySetName = arg.slice("--query-set=".length);
      options.queries.push(...(QUERY_SETS[querySetName] || []));
    } else if (arg.startsWith("--pages=")) {
      options.pageCount = Number(arg.slice("--pages=".length)) || 1;
    } else if (arg.startsWith("--per-page=")) {
      options.perPage = Number(arg.slice("--per-page=".length)) || 10;
    } else if (arg === "--no-readme") {
      options.includeReadme = false;
    } else if (arg.startsWith("--delay-ms=")) {
      options.delayMs = Number(arg.slice("--delay-ms=".length)) || 0;
    }
  });

  if (!options.queries.length) {
    options.queries = [DEFAULT_QUERY];
  }

  return options;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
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

async function getHistoricalGrowth(client, repositoryId, currentStars, days) {
  const result = await client.query(
    `
      select stars_count
      from repository_snapshots
      where repository_id = $1
        and snapshot_date <= current_date - $2::int
      order by snapshot_date desc
      limit 1
    `,
    [repositoryId, days]
  );

  return Math.max(0, currentStars - (result.rows[0]?.stars_count || currentStars));
}

async function upsertRepositorySnapshot(client, repository) {
  const projectKey = slugifyProjectKey(repository.full_name);
  const upsertResult = await client.query(
    `
      insert into repositories (
        project_key,
        github_id,
        full_name,
        owner_login,
        repo_name,
        html_url,
        description,
        language,
        topics,
        default_branch,
        stars_count,
        forks_count,
        open_issues_count,
        watchers_count,
        subscribers_count,
        size_kb,
        created_at_github,
        updated_at_github,
        pushed_at_github,
        archived,
        fork,
        last_collected_at,
        updated_at
      ) values (
        $1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10, $11, $12, $13, $14, $15,
        $16, $17, $18, $19, $20, $21, now(), now()
      )
      on conflict (github_id)
      do update set
        project_key = excluded.project_key,
        full_name = excluded.full_name,
        owner_login = excluded.owner_login,
        repo_name = excluded.repo_name,
        html_url = excluded.html_url,
        description = excluded.description,
        language = excluded.language,
        topics = excluded.topics,
        default_branch = excluded.default_branch,
        stars_count = excluded.stars_count,
        forks_count = excluded.forks_count,
        open_issues_count = excluded.open_issues_count,
        watchers_count = excluded.watchers_count,
        subscribers_count = excluded.subscribers_count,
        size_kb = excluded.size_kb,
        created_at_github = excluded.created_at_github,
        updated_at_github = excluded.updated_at_github,
        pushed_at_github = excluded.pushed_at_github,
        archived = excluded.archived,
        fork = excluded.fork,
        last_collected_at = now(),
        updated_at = now()
      returning id, project_key
    `,
    [
      projectKey,
      repository.id,
      repository.full_name,
      repository.owner.login,
      repository.name,
      repository.html_url,
      repository.description,
      repository.language,
      JSON.stringify(repository.topics || []),
      repository.default_branch,
      repository.stargazers_count,
      repository.forks_count,
      repository.open_issues_count,
      repository.watchers_count,
      repository.subscribers_count,
      repository.size,
      repository.created_at,
      repository.updated_at,
      repository.pushed_at,
      repository.archived,
      repository.fork,
    ]
  );

  const repositoryId = upsertResult.rows[0].id;

  await client.query(
    `
      insert into repository_snapshots (
        repository_id,
        snapshot_date,
        stars_count,
        forks_count,
        open_issues_count,
        watchers_count,
        pushed_at_github
      ) values ($1, current_date, $2, $3, $4, $5, $6)
      on conflict (repository_id, snapshot_date)
      do update set
        stars_count = excluded.stars_count,
        forks_count = excluded.forks_count,
        open_issues_count = excluded.open_issues_count,
        watchers_count = excluded.watchers_count,
        pushed_at_github = excluded.pushed_at_github
    `,
    [
      repositoryId,
      repository.stargazers_count,
      repository.forks_count,
      repository.open_issues_count,
      repository.watchers_count,
      repository.pushed_at,
    ]
  );

  return {
    repositoryId,
    projectKey: upsertResult.rows[0].project_key,
  };
}

async function updateReadme(client, repositoryId, readme) {
  if (!readme?.text) {
    return;
  }

  const currentResult = await client.query(
    `
      select id, sha, content_text
      from repository_readmes
      where repository_id = $1 and is_current = true
      limit 1
    `,
    [repositoryId]
  );

  const current = currentResult.rows[0];
  if (current && current.content_text === readme.text) {
    return;
  }

  await client.query(
    `update repository_readmes set is_current = false where repository_id = $1 and is_current = true`,
    [repositoryId]
  );

  await client.query(
    `
      insert into repository_readmes (repository_id, sha, content_text, fetched_at, is_current)
      values ($1, $2, $3, now(), true)
    `,
    [repositoryId, readme.sha, readme.text]
  );
}

async function writeAnalysis(client, repositoryId, analysis, score) {
  await client.query(
    `
      insert into repository_classifications (
        repository_id,
        category,
        confidence,
        reasons,
        classifier_version,
        classified_at
      ) values ($1, $2, $3, $4::jsonb, 'heuristics-v1', now())
    `,
    [repositoryId, analysis.category, analysis.confidence, JSON.stringify(analysis.reasons)]
  );

  await client.query(
    `
      insert into repository_scores (
        repository_id,
        traction_score,
        activity_score,
        clarity_score,
        commercial_score,
        total_score,
        insight,
        insight_note,
        score_reasons,
        commercial_signals,
        risk_flags,
        scoring_version,
        scored_at
      ) values (
        $1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10::jsonb, $11::jsonb, 'heuristics-v1', now()
      )
    `,
    [
      repositoryId,
      score.traction,
      score.activity,
      score.clarity,
      score.commercial,
      score.total,
      score.insight,
      insightNoteFor(score.insight),
      JSON.stringify(score.reasons),
      JSON.stringify(analysis.commercialSignals),
      JSON.stringify(analysis.risks),
    ]
  );
}

function insightNoteFor(insight) {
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

async function syncRepository(repository, options) {
  const readme = options.includeReadme
    ? await fetchReadme(repository.owner.login, repository.name).catch(() => ({
        text: "",
        sha: null,
      }))
    : { text: "", sha: null };

  const analysis = analyzeRepository({
    repoName: repository.name,
    fullName: repository.full_name,
    description: repository.description || "",
    language: repository.language || "",
    topics: repository.topics || [],
    readmeText: readme.text,
    starsCount: repository.stargazers_count,
    forksCount: repository.forks_count,
    issuesCount: repository.open_issues_count,
    growth30d: 0,
    updatedDaysAgo: daysBetween(repository.updated_at),
  });

  if (!analysis.isAiRelated) {
    return {
      skipped: true,
      fullName: repository.full_name,
      reason: "fora do nicho de IA",
    };
  }

  return withTransaction(async (client) => {
    const { repositoryId, projectKey } = await upsertRepositorySnapshot(client, repository);
    await updateReadme(client, repositoryId, readme);

    const growth30d = await getHistoricalGrowth(
      client,
      repositoryId,
      repository.stargazers_count,
      30
    );

    const refreshedAnalysis = analyzeRepository({
      repoName: repository.name,
      fullName: repository.full_name,
      description: repository.description || "",
      language: repository.language || "",
      topics: repository.topics || [],
      readmeText: readme.text,
      starsCount: repository.stargazers_count,
      forksCount: repository.forks_count,
      issuesCount: repository.open_issues_count,
      growth30d,
      updatedDaysAgo: daysBetween(repository.updated_at),
    });

    const score = scoreRepository(
      {
        starsCount: repository.stargazers_count,
        forksCount: repository.forks_count,
        issuesCount: repository.open_issues_count,
        growth30d,
        updatedDaysAgo: daysBetween(repository.updated_at),
      },
      refreshedAnalysis
    );

    await writeAnalysis(client, repositoryId, refreshedAnalysis, score);

    return {
      skipped: false,
      projectKey,
      fullName: repository.full_name,
      category: refreshedAnalysis.category,
      score: score.total,
      insight: score.insight,
    };
  });
}

if (!isDatabaseConfigured()) {
  throw new Error("DATABASE_URL is not configured");
}

if (!isGitHubConfigured()) {
  throw new Error("GITHUB_TOKEN is not configured");
}

const options = parseArgs(process.argv.slice(2));
const synced = [];
let skipped = 0;
const seenRepositoryIds = new Set();

for (const query of options.queries) {
  for (let page = 1; page <= options.pageCount; page += 1) {
    const search = await searchRepositories({
      query,
      page,
      perPage: options.perPage,
    });

    for (const item of search.items) {
      if (seenRepositoryIds.has(item.id)) {
        console.log(`[skip] ${item.full_name} -> resultado duplicado em outra query`);
        continue;
      }
      seenRepositoryIds.add(item.id);

      const repository = await fetchRepository(item.owner.login, item.name);
      const result = await syncRepository(repository, options);
      if (result.skipped) {
        skipped += 1;
        console.log(`[skip] ${result.fullName} -> ${result.reason}`);
      } else {
        synced.push(result);
        console.log(
          `[sync] ${result.fullName} -> ${result.category} / ${result.score} / ${result.insight}`
        );
      }

      if (options.delayMs > 0) {
        await sleep(options.delayMs);
      }
    }
  }
}

console.log(
  `Synced ${synced.length} AI repositories from GitHub. Skipped ${skipped} repositories outside the AI niche. Processed ${seenRepositoryIds.size} unique search results across ${options.queries.length} queries.`
);
