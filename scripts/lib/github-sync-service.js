import { analyzeRepository, scoreRepository } from "../../server/lib/repo-analyzer.js";
import { withTransaction } from "../../server/lib/db.js";
import {
  mapAnalysisToClassificationRecord,
  mapGitHubRepositoryToAnalysisInput,
  mapGitHubRepositoryToRepositoryRecord,
  mapGitHubRepositoryToSnapshotRecord,
  mapScoreToScoreRecord,
} from "./github-mappers.js";
import { ensureSyncWriteConstraints } from "./sync-write-constraints.js";
import {
  fetchReadme,
  fetchRepository,
  GitHubRequestError,
  searchRepositories,
} from "../../server/lib/github-client.js";
import { finishCollectionJob, startCollectionJob } from "../../server/lib/collection-jobs.js";
import { logger } from "../../server/lib/logger.js";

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

export function parseSyncArgs(argv) {
  const options = {
    queries: [],
    pageCount: 1,
    perPage: 10,
    includeReadme: true,
    delayMs: 0,
    dryRun: false,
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
    } else if (arg === "--dry-run") {
      options.dryRun = true;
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
  const repositoryRecord = mapGitHubRepositoryToRepositoryRecord(repository);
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
      repositoryRecord.projectKey,
      repositoryRecord.githubId,
      repositoryRecord.fullName,
      repositoryRecord.ownerLogin,
      repositoryRecord.repoName,
      repositoryRecord.htmlUrl,
      repositoryRecord.description,
      repositoryRecord.language,
      JSON.stringify(repositoryRecord.topics),
      repositoryRecord.defaultBranch,
      repositoryRecord.starsCount,
      repositoryRecord.forksCount,
      repositoryRecord.openIssuesCount,
      repositoryRecord.watchersCount,
      repositoryRecord.subscribersCount,
      repositoryRecord.sizeKb,
      repositoryRecord.createdAtGitHub,
      repositoryRecord.updatedAtGitHub,
      repositoryRecord.pushedAtGitHub,
      repositoryRecord.archived,
      repositoryRecord.fork,
    ]
  );

  const repositoryId = upsertResult.rows[0].id;
  const snapshotRecord = mapGitHubRepositoryToSnapshotRecord(repositoryId, repository);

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
      ) values ($1, $2, $3, $4, $5, $6, $7)
      on conflict (repository_id, snapshot_date)
      do update set
        stars_count = excluded.stars_count,
        forks_count = excluded.forks_count,
        open_issues_count = excluded.open_issues_count,
        watchers_count = excluded.watchers_count,
        pushed_at_github = excluded.pushed_at_github
    `,
    [
      snapshotRecord.repositoryId,
      snapshotRecord.snapshotDate,
      snapshotRecord.starsCount,
      snapshotRecord.forksCount,
      snapshotRecord.openIssuesCount,
      snapshotRecord.watchersCount,
      snapshotRecord.pushedAtGitHub,
    ]
  );

  return {
    repositoryId,
    projectKey: repositoryRecord.projectKey,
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
  const classificationRecord = mapAnalysisToClassificationRecord(
    repositoryId,
    analysis,
    "heuristics-v1"
  );
  const scoreRecord = mapScoreToScoreRecord(repositoryId, score, analysis, "heuristics-v1");

  await client.query(
    `
      insert into repository_classifications (
        repository_id,
        category,
        confidence,
        reasons,
        classifier_version,
        classified_at
      ) values ($1, $2, $3, $4::jsonb, $5, now())
      on conflict (repository_id, classifier_version)
      do update set
        category = excluded.category,
        confidence = excluded.confidence,
        reasons = excluded.reasons,
        classified_at = now()
    `,
    [
      classificationRecord.repositoryId,
      classificationRecord.category,
      classificationRecord.confidence,
      JSON.stringify(classificationRecord.reasons),
      classificationRecord.classifierVersion,
    ]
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
        $1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10::jsonb, $11::jsonb, $12, now()
      )
      on conflict (repository_id, scoring_version)
      do update set
        traction_score = excluded.traction_score,
        activity_score = excluded.activity_score,
        clarity_score = excluded.clarity_score,
        commercial_score = excluded.commercial_score,
        total_score = excluded.total_score,
        insight = excluded.insight,
        insight_note = excluded.insight_note,
        score_reasons = excluded.score_reasons,
        commercial_signals = excluded.commercial_signals,
        risk_flags = excluded.risk_flags,
        scored_at = now()
    `,
    [
      scoreRecord.repositoryId,
      scoreRecord.tractionScore,
      scoreRecord.activityScore,
      scoreRecord.clarityScore,
      scoreRecord.commercialScore,
      scoreRecord.totalScore,
      scoreRecord.insight,
      scoreRecord.insightNote,
      JSON.stringify(scoreRecord.scoreReasons),
      JSON.stringify(scoreRecord.commercialSignals),
      JSON.stringify(scoreRecord.riskFlags),
      scoreRecord.scoringVersion,
    ]
  );
}

async function syncRepository(repository, options) {
  const readme = options.includeReadme
    ? await fetchReadme(repository.owner.login, repository.name).catch((error) => {
        logger.warn("sync.readme_fetch_failed", {
          repository: repository.full_name,
          error,
        });

        return {
          text: "",
          sha: null,
        };
      })
    : { text: "", sha: null };

  const analysis = analyzeRepository(
    mapGitHubRepositoryToAnalysisInput(repository, readme.text, 0)
  );

  if (!analysis.isAiRelated) {
    return {
      skipped: true,
      fullName: repository.full_name,
      reason: "fora do nicho de IA",
    };
  }

  if (options.dryRun) {
    const score = scoreRepository(
      {
        starsCount: repository.stargazers_count,
        forksCount: repository.forks_count,
        issuesCount: repository.open_issues_count,
        growth30d: 0,
        updatedDaysAgo: mapGitHubRepositoryToAnalysisInput(repository, readme.text, 0)
          .updatedDaysAgo,
      },
      analysis
    );

    return {
      skipped: false,
      dryRun: true,
      projectKey: mapGitHubRepositoryToRepositoryRecord(repository).projectKey,
      fullName: repository.full_name,
      category: analysis.category,
      score: score.total,
      insight: score.insight,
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

    const refreshedAnalysis = analyzeRepository(
      mapGitHubRepositoryToAnalysisInput(repository, readme.text, growth30d)
    );

    const score = scoreRepository(
      {
        starsCount: repository.stargazers_count,
        forksCount: repository.forks_count,
        issuesCount: repository.open_issues_count,
        growth30d,
        updatedDaysAgo: mapGitHubRepositoryToAnalysisInput(repository, readme.text, growth30d)
          .updatedDaysAgo,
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

export async function runGitHubSync(options) {
  if (!options.dryRun) {
    await ensureSyncWriteConstraints();
  }

  const jobId = !options.dryRun
    ? await startCollectionJob("github_sync", {
        queries: options.queries,
        page_count: options.pageCount,
        per_page: options.perPage,
        include_readme: options.includeReadme,
        dry_run: options.dryRun,
      })
    : null;
  const synced = [];
  let skipped = 0;
  const errors = [];
  const seenRepositoryIds = new Set();

  try {
    for (const query of options.queries) {
      for (let page = 1; page <= options.pageCount; page += 1) {
        let search;

        try {
          search = await searchRepositories({
            query,
            page,
            perPage: options.perPage,
          });
        } catch (error) {
          errors.push(summarizeSyncError(error, { stage: "search", query, page }));
          logger.error("sync.search_failed", {
            query,
            page,
            error,
          });
          continue;
        }

        for (const item of search.items) {
          if (seenRepositoryIds.has(item.id)) {
            logger.info("sync.duplicate_search_result_skipped", {
              repository: item.full_name,
              query,
            });
            continue;
          }
          seenRepositoryIds.add(item.id);

          try {
            const repository = await fetchRepository(item.owner.login, item.name);
            const result = await syncRepository(repository, options);

            if (result.skipped) {
              skipped += 1;
              logger.info("sync.repository_skipped", {
                repository: result.fullName,
                reason: result.reason,
              });
            } else {
              synced.push(result);
              logger.info("sync.repository_synced", {
                repository: result.fullName,
                category: result.category,
                score: result.score,
                insight: result.insight,
                dry_run: Boolean(result.dryRun),
              });
            }
          } catch (error) {
            errors.push(
              summarizeSyncError(error, {
                stage: "repository",
                query,
                page,
                repository: item.full_name,
              })
            );
            logger.error("sync.repository_failed", {
              query,
              page,
              repository: item.full_name,
              error,
            });
          }

          if (options.delayMs > 0) {
            await sleep(options.delayMs);
          }
        }
      }
    }

    const status = resolveSyncStatus(errors, synced.length);

    if (jobId) {
      await finishCollectionJob(jobId, status, {
        processed: seenRepositoryIds.size,
        synced: synced.length,
        skipped,
        error_count: errors.length,
        errors: errors.slice(0, 25),
      });
    }

    return {
      synced,
      skipped,
      processed: seenRepositoryIds.size,
      queryCount: options.queries.length,
      errors,
      status,
    };
  } catch (error) {
    if (jobId) {
      await finishCollectionJob(jobId, "failed", {
        processed: seenRepositoryIds.size,
        synced: synced.length,
        skipped,
        error_count: errors.length + 1,
        errors: [...errors, summarizeSyncError(error, { stage: "unexpected" })].slice(0, 25),
      });
    }

    throw error;
  }
}

function resolveSyncStatus(errors, syncedCount) {
  if (!errors.length) {
    return "completed";
  }

  return syncedCount > 0 ? "degraded" : "failed";
}

function summarizeSyncError(error, context = {}) {
  if (error instanceof GitHubRequestError) {
    return {
      ...context,
      type: "github_request_error",
      status: error.status,
      message: error.message,
      path: error.details?.path || null,
    };
  }

  return {
    ...context,
    type: "unexpected_error",
    message: error.message,
  };
}
