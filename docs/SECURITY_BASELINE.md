# Security and Privacy Baseline

This document records the minimum credential and personal-data controls for a public GitScope repository. It does not replace a vulnerability reporting policy or a user-facing privacy notice.

## Credential Scope

| Credential | Purpose | Minimum access | Storage |
| --- | --- | --- | --- |
| `GITHUB_TOKEN` | Scheduled collection of public repository metadata and README files | Read-only public repository access; no write or administration scopes | Render secret on the cron service only |
| `RESEND_API_KEY` | Delivery of temporary login codes | Sending access restricted to the verified GitScope domain | Render secret on the web service only |
| `AUTH_SECRET` | HMAC protection for codes and session tokens | Random value of at least 32 characters | Render-generated secret on the web service only |
| `DATABASE_URL` | PostgreSQL connection | Application database access only | Render-managed database reference |
| `APP_ORIGIN` | Request-origin validation | Not a secret; production origins only | Render Blueprint |
| Render account or API credential | Deployment and production administration | Maintainer access only, protected by 2FA; no Render API credential is required by the application | Render account or approved automation secret store |

Credentials must never be committed, printed in client responses, added to frontend environment variables, or copied into issue and pull request content. Rotate a credential immediately if it appears in a commit, log, screenshot, or third-party conversation.

## Personal Data Map

GitScope currently processes the following user-related data:

| Data | Purpose | Location |
| --- | --- | --- |
| Email address | Account identity and delivery of login codes | `users`, `auth_login_codes` |
| Login-code hash and attempt count | Temporary passwordless authentication | `auth_login_codes` |
| Session-token hash and timestamps | Authenticated sessions and logout | `auth_sessions` |
| Request IP and user agent | Authentication abuse prevention and session audit context | `auth_login_codes`, `auth_sessions` |
| Saved repository identifiers | Per-user watchlist | `watchlist_items` |
| Daily request count | Persistent abuse and cost control | `api_usage_daily` |

Raw login codes and raw session tokens are not stored in PostgreSQL. Repository metadata collected from GitHub is public source data and is kept separately from user identity tables.

## Required Privacy Controls

- Keep the user-facing privacy notice accurate and obtain legal review before broad promotion.
- State the purposes, retention periods, service providers, and contact channel for user requests.
- Define automated removal windows for expired login codes, expired or revoked sessions, and authentication metadata.
- Provide a verified process for account, session, and watchlist deletion requests.
- Limit production database and Render access to maintainers who need it.
- Avoid logging login codes in production and redact credentials and personal data from operational logs.
- Document backup retention and ensure deleted personal data eventually expires from backups.

## Implemented Controls

The scheduled maintenance job purges expired authentication and quota records using documented retention periods. Authenticated users can delete their account and dependent live data, and the product links a public privacy notice before login and from the dashboard.

Legal review, a dedicated privacy contact channel, backup restore verification, and provider-level security settings remain human launch requirements tracked in [`docs/LAUNCH_CHECKLIST.md`](./LAUNCH_CHECKLIST.md).

## Verification

Before every public release:

1. Run a full-history secret scan.
2. Run the automated test suite and production build.
3. Review changes to authentication, database migrations, deployment configuration, and logging.
4. Confirm production secrets remain stored only in Render.
