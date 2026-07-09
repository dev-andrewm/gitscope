import { sampleProjects } from "../shared/sampleProjects.js";
import { isDatabaseConfigured } from "../server/lib/config.js";
import { analyzeRepository, scoreRepository } from "../server/lib/repo-analyzer.js";
import { withTransaction } from "../server/lib/db.js";

if (!isDatabaseConfigured()) {
  throw new Error("DATABASE_URL is not configured");
}

function slugifyProjectKey(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

function daysAgoIso(daysAgo) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - daysAgo);
  return date.toISOString();
}

async function seedProject(project) {
  return withTransaction(async (client) => {
    const projectKey = slugifyProjectKey(`${project.owner}-${project.name}`);
    const updatedAt = daysAgoIso(project.updatedDaysAgo);
    const createdAt = daysAgoIso(project.updatedDaysAgo + 180);
    const pushedAt = updatedAt;

    const repositoryResult = await client.query(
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
          $1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, 'main', $10, $11, $12, $10, null,
          0, $13, $14, $15, false, false, now(), now()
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
          stars_count = excluded.stars_count,
          forks_count = excluded.forks_count,
          open_issues_count = excluded.open_issues_count,
          watchers_count = excluded.watchers_count,
          updated_at_github = excluded.updated_at_github,
          pushed_at_github = excluded.pushed_at_github,
          last_collected_at = now(),
          updated_at = now()
        returning id
      `,
      [
        projectKey,
        Math.abs([...project.id].reduce((sum, char) => sum * 31 + char.charCodeAt(0), 7)),
        `${project.owner}/${project.name}`,
        project.owner,
        project.name,
        `https://github.com/${project.owner}/${project.name}`,
        project.description,
        project.language,
        JSON.stringify(project.topics || []),
        project.stars,
        project.forks,
        project.issues,
        createdAt,
        updatedAt,
        pushedAt,
      ]
    );

    const repositoryId = repositoryResult.rows[0].id;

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
        ) values
          ($1, current_date, $2, $3, $4, $2, $5),
          ($1, current_date - interval '7 days', greatest($2 - $6, 0), greatest($3 - 2, 0), $4, greatest($2 - $6, 0), $5),
          ($1, current_date - interval '30 days', greatest($2 - $7, 0), greatest($3 - 6, 0), $4, greatest($2 - $7, 0), $5)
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
        project.stars,
        project.forks,
        project.issues,
        pushedAt,
        Math.max(1, Math.round(project.starGrowth30d * 0.35)),
        project.starGrowth30d,
      ]
    );

    await client.query(
      `update repository_readmes set is_current = false where repository_id = $1 and is_current = true`,
      [repositoryId]
    );
    await client.query(
      `
        insert into repository_readmes (repository_id, sha, content_text, fetched_at, is_current)
        values ($1, $2, $3, now(), true)
      `,
      [
        repositoryId,
        `sample-${project.id}`,
        [
          `# ${project.name}`,
          project.description,
          `Topicos: ${(project.topics || []).join(", ")}`,
          `Sinais: ${(project.signals || []).join("; ")}`,
        ].join("\n\n"),
      ]
    );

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
      ].join("\n"),
      starsCount: project.stars,
      forksCount: project.forks,
      issuesCount: project.issues,
      growth30d: project.starGrowth30d,
      updatedDaysAgo: project.updatedDaysAgo,
    });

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

    await client.query(
      `
        insert into repository_classifications (
          repository_id,
          category,
          confidence,
          reasons,
          classifier_version,
          classified_at
        ) values ($1, $2, $3, $4::jsonb, 'sample-seed-v1', now())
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
          $1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10::jsonb, $11::jsonb, 'sample-seed-v1', now()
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
        score.insight === "Analisar esta semana"
          ? "Sinais fortes de problema real, tracao e atividade recente."
          : score.insight === "Possivel oportunidade"
            ? "Projeto ainda cedo, mas com aceleracao suficiente para entrar no radar."
            : score.insight === "Ignorar por agora"
              ? "Atividade insuficiente ou sinais fracos para priorizar neste momento."
              : "Vale acompanhar a evolucao e reavaliar quando novos sinais surgirem.",
        JSON.stringify(score.reasons),
        JSON.stringify(analysis.commercialSignals),
        JSON.stringify(analysis.risks),
      ]
    );

    return {
      fullName: `${project.owner}/${project.name}`,
      category: analysis.category,
      score: score.total,
      insight: score.insight,
    };
  });
}

for (const project of sampleProjects) {
  const result = await seedProject(project);
  console.log(
    `[seed] ${result.fullName} -> ${result.category} / ${result.score} / ${result.insight}`
  );
}

console.log(`Seeded ${sampleProjects.length} sample repositories into PostgreSQL.`);
