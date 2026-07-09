import { promises as fs } from "node:fs";
import path from "node:path";
import { GITSCOPE_DEMO_USER_EMAIL, isDatabaseConfigured } from "./config.js";
import { query, withTransaction } from "./db.js";

const DATA_FILE = path.resolve("server/data/watchlist.json");
const DEFAULT_USER = GITSCOPE_DEMO_USER_EMAIL;

async function readStore() {
  const raw = await fs.readFile(DATA_FILE, "utf-8");
  return JSON.parse(raw);
}

async function writeStore(store) {
  await fs.writeFile(DATA_FILE, JSON.stringify(store, null, 2) + "\n", "utf-8");
}

export async function getWatchlist(userId = DEFAULT_USER) {
  if (isDatabaseConfigured()) {
    return getDatabaseWatchlist(userId);
  }

  const store = await readStore();
  return new Set(store[userId] || []);
}

export async function addToWatchlist(projectId, userId = DEFAULT_USER) {
  if (isDatabaseConfigured()) {
    return addDatabaseWatchlistItem(projectId, userId);
  }

  const store = await readStore();
  const current = new Set(store[userId] || []);
  current.add(projectId);
  store[userId] = [...current];
  await writeStore(store);
  return new Set(store[userId]);
}

export async function removeFromWatchlist(projectId, userId = DEFAULT_USER) {
  if (isDatabaseConfigured()) {
    return removeDatabaseWatchlistItem(projectId, userId);
  }

  const store = await readStore();
  const current = new Set(store[userId] || []);
  current.delete(projectId);
  store[userId] = [...current];
  await writeStore(store);
  return new Set(store[userId]);
}

async function ensureDemoUser(userId) {
  return ensureDemoUserWithRunner({ query }, userId);
}

async function ensureDemoUserWithRunner(runner, userId) {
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

async function getDatabaseWatchlist(userId) {
  const userDbId = await ensureDemoUser(userId);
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

async function addDatabaseWatchlistItem(projectId, userId) {
  return withTransaction(async (client) => {
    const userDbId = await ensureDemoUserWithRunner(client, userId);

    const repositoryResult = await client.query(
      `select id, project_key from repositories where project_key = $1 or full_name = $1 limit 1`,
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
      `,
      [userDbId]
    );

    return new Set(watchlist.rows.map((row) => row.project_key));
  });
}

async function removeDatabaseWatchlistItem(projectId, userId) {
  return withTransaction(async (client) => {
    const userDbId = await ensureDemoUserWithRunner(client, userId);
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
      `,
      [userDbId]
    );

    return new Set(watchlist.rows.map((row) => row.project_key));
  });
}
