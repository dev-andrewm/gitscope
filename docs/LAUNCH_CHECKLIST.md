# Public Launch Checklist

The repository can be public while this list is incomplete, but broad promotion and additional write access should wait until every blocking item is verified.

## Automated Controls

- [x] CI runs deterministic tests and a production build.
- [x] CodeQL analyzes JavaScript and TypeScript.
- [x] Dependabot monitors npm and GitHub Actions dependencies.
- [x] Gitleaks scans the complete Git history before release.
- [x] Production health checks validate PostgreSQL connectivity.
- [x] Authenticated reads have a persistent daily per-user quota.
- [x] Expired authentication and usage records have automated retention.
- [x] Users can delete accounts and dependent live data.
- [x] The privacy notice is linked before login and from the dashboard.

## GitHub Administration

- [ ] Add at least one trusted independent reviewer with write access.
- [ ] Import and activate `.github/rulesets/main.json`.
- [ ] Verify `test` and `build` are required and cannot be bypassed routinely.
- [ ] Enable Dependabot alerts and security updates.
- [ ] Enable Secret Protection and push protection when available.
- [ ] Confirm the first CodeQL scan is successful.
- [ ] Enable private vulnerability reporting.

## Production Operations

- [ ] Confirm Render failure notifications reach the maintainer.
- [ ] Configure an external uptime probe for `/api/health`.
- [ ] Confirm the current Render PITR recovery window.
- [ ] Create the first encrypted logical backup export.
- [ ] Complete and record a restore drill.
- [ ] Trigger the cron manually and verify retention and sync success logs.
- [ ] Test login, search, project detail, watchlist, quota headers, logout, and account deletion in production.

## Privacy and Governance

- [ ] Establish a dedicated private privacy-request channel.
- [ ] Obtain legal review of the privacy notice and applicable launch obligations.
- [ ] Confirm provider agreements and account-level multi-factor authentication.
- [ ] Record the person responsible for incident response and backup reviews.
- [ ] Revisit the notice whenever data, purposes, providers, or retention periods change.

Launch approval requires a dated maintainer sign-off after all blocking items are complete.
