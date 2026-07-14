import { query } from "../lib/db.js";

export async function incrementDailyUsage(email, usageDate) {
  const result = await query(
    `
      insert into api_usage_daily (user_id, usage_date, request_count, updated_at)
      select id, $2::date, 1, now()
      from users
      where email = $1
      on conflict (user_id, usage_date) do update
        set request_count = api_usage_daily.request_count + 1,
            updated_at = now()
      returning usage_date, request_count
    `,
    [email, usageDate]
  );

  if (!result.rows[0]) {
    throw new Error("Cannot record usage for an unknown user");
  }

  return result.rows[0];
}
