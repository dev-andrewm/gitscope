# Production Operations

## Service Inventory

| Component | Provider | Recovery dependency |
| --- | --- | --- |
| Web service | Render | Last known-good deploy and Git repository |
| PostgreSQL | Render | Point-in-time recovery and logical exports |
| Scheduled sync and retention | Render Cron | GitHub token and database availability |
| Login email | Resend | Domain verification and sending API key |
| Domain and DNS | GoDaddy | Account access and current DNS records |

Production access is restricted to the maintainer and protected with multi-factor authentication wherever the provider supports it.

## Health and Monitoring

Render probes `/api/health`. The endpoint returns `200` only when the production database is configured and answers `select 1`; database failure returns `503`. Requests carry an `X-Request-ID`, using the Cloudflare `CF-Ray` value when available, and logs include that identifier without query strings or user email addresses.

Configure Render workspace notifications to at least **Only failure notifications** for failed deploys, failed cron runs, unhealthy services, and recovery events. Add an independent HTTPS uptime probe for `https://gitscope.codes/api/health` before broad promotion. Never include secrets or personal data in alert payloads.

Review weekly:

- web-service error rate and health restarts;
- scheduled sync result and GitHub rate-limit warnings;
- retention-job completion;
- database storage, connections, and slow queries;
- Resend delivery failures and authentication abuse signals;
- GitHub Dependabot, CodeQL, and secret-scanning alerts.

## Backup and Recovery

The paid Render PostgreSQL service provides point-in-time recovery. The available recovery window depends on the Render workspace plan and must be confirmed in the database **Recovery** page. Render logical exports are retained by the provider for seven days.

Minimum policy:

- keep PITR enabled and confirm its recovery window monthly;
- create a logical export before a destructive migration or large backfill;
- create a monthly logical export and retain it encrypted for 30 days outside the production account;
- restrict backup access to the maintainer and never attach exports to issues or pull requests;
- complete a quarterly restore drill into an isolated database and record the date, duration, and result;
- delete expired external exports securely.

Recovery sequence:

1. Stop mutations or place the service in maintenance mode.
2. Restore PITR into a new Render database instead of overwriting the affected instance.
3. Validate schema version, repository count, authentication, watchlists, and quota records.
4. Update `DATABASE_URL` through the managed Render database reference.
5. redeploy, verify `/api/health`, and run a login/search/watchlist smoke test.
6. Preserve logs, document the incident, and remove the old database only after validation.

## Data Retention

The existing sync cron runs `npm run maintenance:retention` before repository synchronization. The job removes expired login codes after 7 days, expired or revoked sessions after 30 days, and daily quota records after 90 days. All periods are configurable through Render environment variables.

Account deletion uses the authenticated `DELETE /api/account` endpoint and PostgreSQL cascades. Backups can retain deleted data until their recovery or export window expires.

## Incident Response

| Severity | Example | Initial response target |
| --- | --- | --- |
| SEV-1 | credential exposure, cross-user data access, destructive data loss | immediately, target 30 minutes |
| SEV-2 | login unavailable, database outage, sustained error spike | target 2 hours |
| SEV-3 | degraded sync, isolated feature failure, non-sensitive bug | next maintenance window |

For every SEV-1 or SEV-2 incident:

1. Contain the issue by disabling the affected credential, deploy, endpoint, or integration.
2. Preserve request IDs and redacted logs; do not copy raw personal data into tickets.
3. Assess affected users, data, time window, and third parties.
4. Restore service from a known-good deploy or database recovery point.
5. Rotate exposed credentials and invalidate affected sessions.
6. Communicate factually through an appropriate private or public channel.
7. Write a post-incident record with root cause, timeline, corrective actions, and owners.

Potential personal-data incidents require legal assessment of notification duties and timelines. Do not make a public disclosure before containment and impact review.
