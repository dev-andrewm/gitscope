import { query, withTransaction } from "../lib/db.js";

export async function createLoginCode({
  email,
  codeHash,
  expiresAt,
  requestIp = "",
  userAgent = "",
}) {
  await query(
    `
      update auth_login_codes
      set consumed_at = now()
      where email = $1
        and consumed_at is null
    `,
    [email]
  );

  const result = await query(
    `
      insert into auth_login_codes (
        email,
        code_hash,
        expires_at,
        request_ip,
        user_agent
      ) values ($1, $2, $3, $4, $5)
      returning id, email, expires_at, attempts, consumed_at
    `,
    [email, codeHash, expiresAt, requestIp, userAgent]
  );

  return result.rows[0];
}

export async function getActiveLoginCode(email) {
  const result = await query(
    `
      select id, email, code_hash, expires_at, consumed_at, attempts
      from auth_login_codes
      where email = $1
        and consumed_at is null
      order by created_at desc
      limit 1
    `,
    [email]
  );

  return result.rows[0] || null;
}

export async function incrementLoginCodeAttempts(loginCodeId) {
  const result = await query(
    `
      update auth_login_codes
      set attempts = attempts + 1
      where id = $1
      returning attempts
    `,
    [loginCodeId]
  );

  return result.rows[0]?.attempts || 0;
}

export async function consumeLoginCode(loginCodeId) {
  await query(
    `
      update auth_login_codes
      set consumed_at = now()
      where id = $1
    `,
    [loginCodeId]
  );
}

export async function createSessionForEmail({
  email,
  tokenHash,
  expiresAt,
  requestIp = "",
  userAgent = "",
}) {
  return withTransaction(async (client) => {
    const userResult = await client.query(
      `
        insert into users (email, email_verified_at, last_login_at, updated_at)
        values ($1, now(), now(), now())
        on conflict (email) do update
          set email_verified_at = coalesce(users.email_verified_at, now()),
              last_login_at = now(),
              updated_at = now()
        returning id, email
      `,
      [email]
    );

    const user = userResult.rows[0];
    const sessionResult = await client.query(
      `
        insert into auth_sessions (
          user_id,
          token_hash,
          expires_at,
          request_ip,
          user_agent
        ) values ($1, $2, $3, $4, $5)
        returning id, user_id, expires_at, revoked_at, created_at, last_seen_at
      `,
      [user.id, tokenHash, expiresAt, requestIp, userAgent]
    );

    return {
      user,
      session: sessionResult.rows[0],
    };
  });
}

export async function getSessionByTokenHash(tokenHash) {
  const result = await query(
    `
      select
        s.id,
        s.user_id,
        s.expires_at,
        s.revoked_at,
        s.created_at,
        s.last_seen_at,
        u.email
      from auth_sessions s
      join users u on u.id = s.user_id
      where s.token_hash = $1
      limit 1
    `,
    [tokenHash]
  );

  return result.rows[0] || null;
}

export async function touchSession(sessionId) {
  await query(
    `
      update auth_sessions
      set last_seen_at = now()
      where id = $1
    `,
    [sessionId]
  );
}

export async function revokeSession(tokenHash) {
  await query(
    `
      update auth_sessions
      set revoked_at = now()
      where token_hash = $1
        and revoked_at is null
    `,
    [tokenHash]
  );
}

export async function deleteUserByEmail(email) {
  const result = await query(
    `
      delete from users
      where email = $1
      returning id
    `,
    [email]
  );

  return Boolean(result.rows[0]);
}
