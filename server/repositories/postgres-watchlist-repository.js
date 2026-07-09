import { query, withTransaction } from "../lib/db.js";

async function ensureUserWithRunner(runner, userId) {
  const inserted = await runner.query(
    `
      insert into users (email)
      values ($1)
      on conflict (email) do update set email = excluded.email
      returning id
    `,
    [userId]
  );

  return inserted.rows[0].id;
}

async function ensureUser(userId) {
  return ensureUserWithRunner({ query }, userId);
}

export async function getWatchlist(userId) {
  const userDbId = await ensureUser(userId);
  const result = await query(
    `
      select r.project_key
      from watchlist_items wi
      join repositories r on r.id = wi.repository_id
      where wi.user_id = $1
      order by wi.created_at desc
    `,
    [userDbId]
  );

  return new Set(result.rows.map((row) => row.project_key));
}

export async function addToWatchlist(projectId, userId) {
  return withTransaction(async (client) => {
    const userDbId = await ensureUserWithRunner(client, userId);

    const repositoryResult = await client.query(
      `select id from repositories where project_key = $1 or full_name = $1 limit 1`,
      [projectId]
    );

    if (!repositoryResult.rows[0]) {
      throw new Error("Project not found");
    }

    await client.query(
      `
        insert into watchlist_items (user_id, repository_id)
        values ($1, $2)
        on conflict (user_id, repository_id) do nothing
      `,
      [userDbId, repositoryResult.rows[0].id]
    );

    const watchlist = await client.query(
      `
        select r.project_key
        from watchlist_items wi
        join repositories r on r.id = wi.repository_id
        where wi.user_id = $1
        order by wi.created_at desc
      `,
      [userDbId]
    );

    return new Set(watchlist.rows.map((row) => row.project_key));
  });
}

export async function removeFromWatchlist(projectId, userId) {
  return withTransaction(async (client) => {
    const userDbId = await ensureUserWithRunner(client, userId);

    await client.query(
      `
        delete from watchlist_items
        where user_id = $1
          and repository_id in (
            select id from repositories where project_key = $2 or full_name = $2
          )
      `,
      [userDbId, projectId]
    );

    const watchlist = await client.query(
      `
        select r.project_key
        from watchlist_items wi
        join repositories r on r.id = wi.repository_id
        where wi.user_id = $1
        order by wi.created_at desc
      `,
      [userDbId]
    );

    return new Set(watchlist.rows.map((row) => row.project_key));
  });
}
