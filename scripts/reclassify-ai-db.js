import { isDatabaseConfigured } from "../server/lib/config.js";
import { query, withTransaction } from "../server/lib/db.js";
import { analyzeRepository, scoreRepository } from "../server/lib/repo-analyzer.js";

if (!isDatabaseConfigured()) {
  throw new Error("DATABASE_URL is not configured");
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

const repositories = await query(`
  select
    r.id,
    r.full_name,
    r.repo_name,
    r.description,
    r.language,
    r.topics,
    r.stars_count,
    r.forks_count,
    r.open_issues_count,
    greatest(extract(day from now() - coalesce(r.updated_at_github, now()))::int, 0) as updated_days_ago,
    greatest(
      r.stars_count - coalesce((
        select snap.stars_count
        from repository_snapshots snap
        where snap.repository_id = r.id
          and snap.snapshot_date <= current_date - interval '30 days'
        order by snap.snapshot_date desc
        limit 1
      ), r.stars_count),
      0
    ) as growth_30d,
    coalesce((
      select rr.content_text
      from repository_readmes rr
      where rr.repository_id = r.id and rr.is_current = true
      order by rr.fetched_at desc
      limit 1
    ), '') as readme_text
  from repositories r
`);

let kept = 0;
let removed = 0;

for (const repo of repositories.rows) {
  const analysis = analyzeRepository({
    repoName: repo.repo_name,
    fullName: repo.full_name,
    description: repo.description || "",
    language: repo.language || "",
    topics: repo.topics || [],
    readmeText: repo.readme_text || "",
    starsCount: repo.stars_count,
    forksCount: repo.forks_count,
    issuesCount: repo.open_issues_count,
    growth30d: repo.growth_30d,
    updatedDaysAgo: repo.updated_days_ago,
  });

  if (!analysis.isAiRelated) {
    await query(`delete from repositories where id = $1`, [repo.id]);
    removed += 1;
    console.log(`[removed] ${repo.full_name} -> fora do nicho de IA`);
    continue;
  }

  const score = scoreRepository(
    {
      starsCount: repo.stars_count,
      forksCount: repo.forks_count,
      issuesCount: repo.open_issues_count,
      growth30d: repo.growth_30d,
      updatedDaysAgo: repo.updated_days_ago,
    },
    analysis
  );

  await withTransaction(async (client) => {
    await client.query(
      `
        insert into repository_classifications (
          repository_id,
          category,
          confidence,
          reasons,
          classifier_version,
          classified_at
        ) values ($1, $2, $3, $4::jsonb, 'ai-niche-v1', now())
      `,
      [repo.id, analysis.category, analysis.confidence, JSON.stringify(analysis.reasons)]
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
          $1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10::jsonb, $11::jsonb, 'ai-niche-v1', now()
        )
      `,
      [
        repo.id,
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
  });

  kept += 1;
  console.log(`[kept] ${repo.full_name} -> ${analysis.category} / ${score.total} / ${score.insight}`);
}

console.log(`Reclassified ${kept} AI repositories and removed ${removed} non-AI repositories.`);
