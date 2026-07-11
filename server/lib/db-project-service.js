import { query } from "./db.js";
import { getFreshnessSummary } from "./collection-jobs.js";

function mapRowToProject(row, watchlist = new Set()) {
  return {
    id: row.project_key,
    github_id: Number(row.github_id),
    repo_name: row.repo_name,
    owner_login: row.owner_login,
    full_name: row.full_name,
    html_url: row.html_url,
    description: row.description,
    language: row.language,
    topics: row.topics || [],
    stars_count: row.stars_count,
    forks_count: row.forks_count,
    open_issues_count: row.open_issues_count,
    growth_7d: row.growth_7d,
    growth_30d: row.growth_30d,
    updated_days_ago: row.updated_days_ago,
    updated_at_github: row.updated_at_github,
    category: row.category || "Sem categoria",
    confidence: Number(row.confidence || 0),
    insight: row.insight || "Monitorar",
    insight_tone: row.insight_tone || "monitorar",
    insight_note: row.insight_note || "Vale acompanhar a evolucao e revisar depois.",
    metrics: {
      traction: row.traction_score || 0,
      activity: row.activity_score || 0,
      clarity: row.clarity_score || 0,
      commercial: row.commercial_score || 0,
      score: row.total_score || 0,
    },
    reasons: row.classification_reasons || [],
    signals: row.classification_reasons || [],
    commercial_signals: row.commercial_signals || [],
    risks: row.risk_flags || [],
    readme_excerpt: row.readme_excerpt || "",
    saved: watchlist.has(row.project_key),
  };
}

function normalizeFilterList(value) {
  const list = Array.isArray(value) ? value : [value];
  return [...new Set(
    list
      .flatMap((item) => String(item || "").split(","))
      .map((item) => item.trim())
      .filter((item) => item && item !== "all")
  )];
}

function buildWhereClause(filters = {}, values = []) {
  const where = [`coalesce(classification.category, '') like 'IA / %'`];
  const selectedLanguages = normalizeFilterList(filters.language);

  if (filters.category && filters.category !== "all") {
    values.push(filters.category);
    where.push(`coalesce(classification.category, '') = $${values.length}`);
  }

  if (filters.insight && filters.insight !== "all") {
    values.push(filters.insight);
    where.push(`coalesce(score.insight, '') = $${values.length}`);
  }

  if (selectedLanguages.length) {
    values.push(selectedLanguages);
    where.push(`coalesce(r.language, '') = any($${values.length})`);
  }

  if (filters.min_score) {
    values.push(Number(filters.min_score));
    where.push(`coalesce(score.total_score, 0) >= $${values.length}`);
  }

  if (filters.search) {
    values.push(`%${String(filters.search).trim().toLowerCase()}%`);
    where.push(`(
      lower(r.full_name) like $${values.length}
      or lower(coalesce(r.description, '')) like $${values.length}
      or lower(coalesce(r.language, '')) like $${values.length}
      or lower(coalesce(classification.category, '')) like $${values.length}
      or exists (
        select 1
        from jsonb_array_elements_text(coalesce(r.topics, '[]'::jsonb)) as topic
        where lower(topic) like $${values.length}
      )
    )`);
  }

  return where.length ? `where ${where.join(" and ")}` : "";
}

function appendWhereCondition(whereClause, condition) {
  if (!condition) {
    return whereClause;
  }

  return `${whereClause ? `${whereClause} and` : "where"} ${condition}`;
}

function buildScopedQuery(filters = {}, watchlistIds = null) {
  const values = [];

  if (watchlistIds) {
    values.push(watchlistIds);
  }

  const whereClause = buildWhereClause(filters, values);
  const scopedWhereClause = appendWhereCondition(
    whereClause,
    watchlistIds ? `r.project_key = any($1)` : ""
  );

  return {
    values,
    whereClause: scopedWhereClause,
  };
}

function buildSortClause(sort) {
  switch (sort) {
    case "growth":
      return `order by growth_30d desc, coalesce(score.total_score, 0) desc`;
    case "stars":
      return `order by r.stars_count desc, coalesce(score.total_score, 0) desc`;
    case "recent":
      return `order by r.updated_at_github desc nulls last`;
    case "score":
    default:
      return `order by coalesce(score.total_score, 0) desc, growth_30d desc`;
  }
}

export function normalizeLanguageCounts(rawCounts = {}) {
  if (!rawCounts) {
    return {};
  }

  if (typeof rawCounts === "string") {
    try {
      return normalizeLanguageCounts(JSON.parse(rawCounts));
    } catch {
      return {};
    }
  }

  const entries =
    rawCounts instanceof Map
      ? [...rawCounts.entries()]
      : Array.isArray(rawCounts)
        ? rawCounts
        : Object.entries(rawCounts);

  return entries.reduce((counts, [language, count]) => {
    const normalizedLanguage = String(language || "").trim();
    const normalizedCount = Number(count);

    if (!normalizedLanguage || !Number.isFinite(normalizedCount)) {
      return counts;
    }

    counts[normalizedLanguage] = normalizedCount;
    return counts;
  }, {});
}

function baseFromClause() {
  return `
    from repositories r
    left join lateral (
      select
        rc.category,
        rc.confidence,
        rc.reasons as classification_reasons
      from repository_classifications rc
      where rc.repository_id = r.id
      order by rc.classified_at desc
      limit 1
    ) classification on true
    left join lateral (
      select
        rs.traction_score,
        rs.activity_score,
        rs.clarity_score,
        rs.commercial_score,
        rs.total_score,
        rs.insight,
        rs.score_reasons,
        rs.insight_note,
        rs.commercial_signals,
        rs.risk_flags,
        case
          when rs.insight = 'Analisar esta semana' then 'analisar'
          when rs.insight = 'Possivel oportunidade' then 'oportunidade'
          when rs.insight = 'Ignorar por agora' then 'ignorar'
          else 'monitorar'
        end as insight_tone
      from repository_scores rs
      where rs.repository_id = r.id
      order by rs.scored_at desc
      limit 1
    ) score on true
    left join lateral (
      select left(rr.content_text, 1200) as readme_excerpt
      from repository_readmes rr
      where rr.repository_id = r.id and rr.is_current = true
      order by rr.fetched_at desc
      limit 1
    ) readme on true
    left join lateral (
      select snap.stars_count
      from repository_snapshots snap
      where snap.repository_id = r.id
        and snap.snapshot_date <= current_date - interval '7 days'
      order by snap.snapshot_date desc
      limit 1
    ) snap7 on true
    left join lateral (
      select snap.stars_count
      from repository_snapshots snap
      where snap.repository_id = r.id
        and snap.snapshot_date <= current_date - interval '30 days'
      order by snap.snapshot_date desc
      limit 1
    ) snap30 on true
  `;
}

function baseSelectClause() {
  return `
    select
      r.project_key,
      r.github_id,
      r.repo_name,
      r.owner_login,
      r.full_name,
      r.html_url,
      r.description,
      r.language,
      r.topics,
      r.stars_count,
      r.forks_count,
      r.open_issues_count,
      greatest(r.stars_count - coalesce(snap7.stars_count, r.stars_count), 0) as growth_7d,
      greatest(r.stars_count - coalesce(snap30.stars_count, r.stars_count), 0) as growth_30d,
      greatest(extract(day from now() - coalesce(r.updated_at_github, now()))::int, 0) as updated_days_ago,
      r.updated_at_github,
      classification.category,
      classification.confidence,
      classification.classification_reasons,
      score.traction_score,
      score.activity_score,
      score.clarity_score,
      score.commercial_score,
      score.total_score,
      score.insight,
      score.insight_tone,
      score.insight_note,
      score.commercial_signals,
      score.risk_flags,
      readme.readme_excerpt
  `;
}

export async function listProjects(filters = {}, watchlist = new Set()) {
  const shouldFilterWatchlist = filters.watchlist_only === "true";
  const watchlistIds = shouldFilterWatchlist ? [...watchlist] : null;

  if (shouldFilterWatchlist) {
    if (!watchlistIds.length) {
      const freshness = await getFreshnessSummary();
      return {
        items: [],
        page: Math.max(1, Number(filters.page) || 1),
        page_size: Math.min(50, Math.max(1, Number(filters.page_size) || 20)),
        total: 0,
        freshness,
        available_filters: {
          categories: [],
          insights: [],
          languages: [],
          language_counts: {},
        },
      };
    }
  }

  const listScope = buildScopedQuery(filters, watchlistIds);
  const categoryScope = buildScopedQuery({}, watchlistIds);
  const insightScope = buildScopedQuery({ ...filters, insight: "all" }, watchlistIds);
  const languageScope = buildScopedQuery({ ...filters, language: "all" }, watchlistIds);
  const page = Math.max(1, Number(filters.page) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(filters.page_size) || 20));
  const sortClause = buildSortClause(filters.sort);
  const itemValues = [...listScope.values, pageSize, (page - 1) * pageSize];

  const [itemsResult, countResult, categoriesResult, insightsResult, languagesResult, freshness] =
    await Promise.all([
      query(
        `${baseSelectClause()} ${baseFromClause()} ${listScope.whereClause} ${sortClause} limit $${
          itemValues.length - 1
        } offset $${itemValues.length}`,
        itemValues
      ),
      query(
        `select count(*)::int as total ${baseFromClause()} ${listScope.whereClause}`,
        listScope.values
      ),
      query(
        `
          select array_remove(array_agg(distinct category order by category), null) as categories
          from (
            select classification.category
            ${baseFromClause()}
            ${categoryScope.whereClause}
          ) enriched
        `,
        categoryScope.values
      ),
      query(
        `
          select array_remove(array_agg(distinct insight order by insight), null) as insights
          from (
            select score.insight
            ${baseFromClause()}
            ${insightScope.whereClause}
          ) enriched
        `,
        insightScope.values
      ),
      query(
        `
          select
            array_remove(array_agg(language order by language), null) as languages,
            coalesce(
              jsonb_object_agg(language, total) filter (where language is not null),
              '{}'::jsonb
            ) as language_counts
          from (
            select r.language, count(*)::int as total
            ${baseFromClause()}
            ${languageScope.whereClause}
            group by r.language
          ) enriched
        `,
        languageScope.values
      ),
      getFreshnessSummary(),
    ]);
  const languageCounts = normalizeLanguageCounts(languagesResult.rows[0]?.language_counts);

  return {
    items: itemsResult.rows.map((row) => mapRowToProject(row, watchlist)),
    page,
    page_size: pageSize,
    total: countResult.rows[0]?.total || 0,
    freshness,
    available_filters: {
      categories: categoriesResult.rows[0]?.categories || [],
      insights: insightsResult.rows[0]?.insights || [],
      languages: [
        ...new Set([
          ...(languagesResult.rows[0]?.languages || []),
          ...Object.keys(languageCounts),
        ]),
      ].sort((left, right) => left.localeCompare(right, "pt-BR")),
      language_counts: languageCounts,
    },
  };
}

export async function getProjectById(projectId, watchlist = new Set()) {
  const [result, freshness] = await Promise.all([
    query(
      `
        ${baseSelectClause()}
        ${baseFromClause()}
        where (r.project_key = $1 or r.full_name = $1)
          and coalesce(classification.category, '') like 'IA / %'
        limit 1
      `,
      [projectId]
    ),
    getFreshnessSummary(),
  ]);

  if (!result.rows[0]) {
    return null;
  }

  return {
    ...mapRowToProject(result.rows[0], watchlist),
    freshness,
  };
}

export async function getStats(watchlist = new Set()) {
  const [result, fastestResult, freshness] = await Promise.all([
    query(`
      select
        count(*)::int as repositories_total,
        count(*) filter (where score.insight = 'Analisar esta semana')::int as high_priority_total,
        count(*) filter (where score.insight = 'Possivel oportunidade')::int as opportunities_total,
        coalesce(round(avg(score.total_score))::int, 0) as average_score
      ${baseFromClause()}
      where coalesce(classification.category, '') like 'IA / %'
    `),
    query(`
      select
        r.full_name,
        greatest(r.stars_count - coalesce(snap30.stars_count, r.stars_count), 0) as growth_30d
      from repositories r
      left join lateral (
        select stars_count
        from repository_snapshots snap
        where snap.repository_id = r.id
          and snap.snapshot_date <= current_date - interval '30 days'
        order by snap.snapshot_date desc
        limit 1
      ) snap30 on true
      where exists (
        select 1
        from repository_classifications rc
        where rc.repository_id = r.id
          and rc.category like 'IA / %'
      )
      order by growth_30d desc, r.stars_count desc
      limit 1
    `),
    getFreshnessSummary(),
  ]);

  return {
    ...result.rows[0],
    fastest_growing: {
      full_name: fastestResult.rows[0]?.full_name || "Sem dados",
      growth_30d: fastestResult.rows[0]?.growth_30d || 0,
    },
    watchlist_total: watchlist.size,
    freshness,
  };
}

export async function projectExists(projectId) {
  const result = await query(
    `select 1 from repositories where project_key = $1 or full_name = $1 limit 1`,
    [projectId]
  );
  return Boolean(result.rows[0]);
}
