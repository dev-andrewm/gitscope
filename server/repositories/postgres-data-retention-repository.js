import { withTransaction } from "../lib/db.js";

export async function purgeExpiredData({
  loginCodeCutoff,
  sessionCutoff,
  usageCutoff,
}) {
  return withTransaction(async (client) => {
    const loginCodes = await client.query(
      "delete from auth_login_codes where expires_at < $1",
      [loginCodeCutoff]
    );
    const sessions = await client.query(
      `
        delete from auth_sessions
        where expires_at < $1
           or (revoked_at is not null and revoked_at < $1)
      `,
      [sessionCutoff]
    );
    const usage = await client.query(
      "delete from api_usage_daily where usage_date < $1::date",
      [usageCutoff]
    );

    return {
      loginCodes: loginCodes.rowCount,
      sessions: sessions.rowCount,
      usageDays: usage.rowCount,
    };
  });
}
