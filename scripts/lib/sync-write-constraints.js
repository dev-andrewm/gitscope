import { query } from "../../server/lib/db.js";

export async function ensureSyncWriteConstraints() {
  const classificationsIndexed = await tryCreateUniqueIndex(`
    create unique index if not exists repository_classifications_repo_version_idx
      on repository_classifications (repository_id, classifier_version)
  `);

  if (!classificationsIndexed) {
    await query(`
      delete from repository_classifications rc
      using repository_classifications newer
      where rc.repository_id = newer.repository_id
        and rc.classifier_version = newer.classifier_version
        and rc.id < newer.id
    `);

    await query(`
      create unique index if not exists repository_classifications_repo_version_idx
        on repository_classifications (repository_id, classifier_version)
    `);
  }

  const scoresIndexed = await tryCreateUniqueIndex(`
    create unique index if not exists repository_scores_repo_version_idx
      on repository_scores (repository_id, scoring_version)
  `);

  if (!scoresIndexed) {
    await query(`
      delete from repository_scores rs
      using repository_scores newer
      where rs.repository_id = newer.repository_id
        and rs.scoring_version = newer.scoring_version
        and rs.id < newer.id
    `);

    await query(`
      create unique index if not exists repository_scores_repo_version_idx
        on repository_scores (repository_id, scoring_version)
    `);
  }
}

async function tryCreateUniqueIndex(sql) {
  try {
    await query(sql);
    return true;
  } catch {
    return false;
  }
}
