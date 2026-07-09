import { isDatabaseConfigured } from "./config.js";
import { query } from "./db.js";

export async function startCollectionJob(jobType, metadata = {}) {
  if (!isDatabaseConfigured()) {
    return null;
  }

  const result = await query(
    `
      insert into collection_jobs (job_type, status, metadata)
      values ($1, 'running', $2::jsonb)
      returning id
    `,
    [jobType, JSON.stringify(metadata)]
  );

  return result.rows[0]?.id || null;
}

export async function finishCollectionJob(jobId, status, metadata = {}) {
  if (!jobId || !isDatabaseConfigured()) {
    return;
  }

  await query(
    `
      update collection_jobs
      set status = $2,
          finished_at = now(),
          metadata = $3::jsonb
      where id = $1
    `,
    [jobId, status, JSON.stringify(metadata)]
  );
}

export async function getFreshnessSummary() {
  if (!isDatabaseConfigured()) {
    return SAMPLE_FRESHNESS;
  }

  const [latestJobResult, latestSuccessfulJobResult, lastCollectedResult] = await Promise.all([
    query(
      `
        select status, started_at, finished_at, metadata
        from collection_jobs
        where job_type = 'github_sync'
        order by started_at desc
        limit 1
      `
    ),
    query(
      `
        select finished_at
        from collection_jobs
        where job_type = 'github_sync'
          and status = 'completed'
        order by started_at desc
        limit 1
      `
    ),
    query(`select max(last_collected_at) as last_collected_at from repositories`),
  ]);

  const latestJob = latestJobResult.rows[0] || null;
  const lastSuccessfulSyncAt = latestSuccessfulJobResult.rows[0]?.finished_at || null;
  const lastCollectedAt = lastCollectedResult.rows[0]?.last_collected_at || null;

  if (!latestJob && !lastCollectedAt) {
    return {
      source: "database",
      is_stale: true,
      status: "empty",
      reason: "no_sync_data",
      message: "Ainda nao existe sincronizacao concluida no banco.",
      last_collected_at: null,
      last_attempted_sync_at: null,
      last_successful_sync_at: null,
    };
  }

  const status = latestJob?.status || "completed";
  const isStale = status === "failed" || status === "degraded";

  return {
    source: "database",
    is_stale: isStale,
    status,
    reason: isStale ? "sync_degraded" : "fresh",
    message: buildFreshnessMessage(status, lastSuccessfulSyncAt, lastCollectedAt),
    last_collected_at: lastCollectedAt,
    last_attempted_sync_at: latestJob?.finished_at || latestJob?.started_at || null,
    last_successful_sync_at: lastSuccessfulSyncAt,
  };
}

const SAMPLE_FRESHNESS = {
  source: "sample",
  is_stale: false,
  status: "sample",
  reason: "sample_data",
  message: "Modo de amostra local ativo.",
  last_collected_at: null,
  last_attempted_sync_at: null,
  last_successful_sync_at: null,
};

function buildFreshnessMessage(status, lastSuccessfulSyncAt, lastCollectedAt) {
  if (status === "failed") {
    return lastSuccessfulSyncAt
      ? `Ultima sincronizacao falhou. Exibindo dados coletados ate ${lastSuccessfulSyncAt}.`
      : "Ultima sincronizacao falhou. Exibindo os dados locais mais recentes disponiveis.";
  }

  if (status === "degraded") {
    return lastCollectedAt
      ? `Sincronizacao parcial. Parte do radar pode estar desatualizada desde ${lastCollectedAt}.`
      : "Sincronizacao parcial. Parte do radar pode estar desatualizada.";
  }

  if (status === "running") {
    return "Sincronizacao em andamento. Os dados atuais continuam disponiveis.";
  }

  return "Radar atualizado a partir do banco local.";
}
