# Privacy Notice

Effective date: July 14, 2026.

This notice explains how GitScope handles personal data. It is a technical transparency document and must receive legal review before a broad public launch.

## Data and Purpose

GitScope processes an email address to deliver passwordless login codes and identify an account. Authentication records may include a hashed code or session token, expiry and access timestamps, request IP, and browser user agent for security and abuse prevention. A user's watchlist and daily API usage count are associated with that account.

GitScope also stores public repository metadata collected from GitHub. User searches read the GitScope database and do not trigger real-time GitHub API requests.

## Service Providers

- Render hosts the application and PostgreSQL database.
- Resend delivers login emails.
- GitHub provides public repository metadata and hosts the source repository.
- GoDaddy provides DNS registration for the public domain.

These providers process data according to their own terms and privacy notices. GitScope does not sell personal data.

## Retention

- Expired login-code records are removed after 7 days.
- Expired or revoked sessions are removed after 30 days.
- Daily usage counters are removed after 90 days.
- Account and watchlist data remain until the user deletes the account.
- Provider backups follow the retention described in the operational runbook and may retain deleted records temporarily until backup expiry.

## Cookies and Security

GitScope uses one HTTP-only, secure, same-site session cookie. It is required for authentication and is not used for advertising. Raw login codes and session tokens are not stored in PostgreSQL. Production secrets remain in Render and are never delivered to the browser.

## User Choices and Rights

Authenticated users can permanently delete their account from the dashboard. This removes the user, active sessions, watchlist, and daily counters from the live database. Users can view their current email and watchlist in the product. To use another email address, delete the current account and register again.

For another privacy request, contact the maintainer through the [GitHub profile](https://github.com/dev-andrewm) without posting personal data publicly. A dedicated private privacy channel remains a launch requirement. Security vulnerabilities must follow the private process in [SECURITY.md](./SECURITY.md).

## Changes

Material changes to this notice will be published in this repository and reflected on the public privacy page. Continued use after a change is subject to the updated notice.
