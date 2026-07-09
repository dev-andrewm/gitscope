import { sampleProjects } from "../shared/sampleProjects.js";
import { isDatabaseConfigured } from "../server/lib/config.js";
import { query } from "../server/lib/db.js";

if (!isDatabaseConfigured()) {
  throw new Error("DATABASE_URL is not configured");
}

const fullNames = sampleProjects.map((project) => `${project.owner}/${project.name}`);

const result = await query(
  `
    delete from repositories
    where full_name = any($1::text[])
    returning full_name
  `,
  [fullNames]
);

console.log(`Removed ${result.rowCount} sample repositories.`);
for (const row of result.rows) {
  console.log(`[removed] ${row.full_name}`);
}
