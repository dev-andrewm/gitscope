# GitScope

**An explainable GitHub radar for discovering promising AI projects before they become obvious.**

[![CI](https://github.com/dev-andrewm/gitscope/actions/workflows/ci.yml/badge.svg)](https://github.com/dev-andrewm/gitscope/actions/workflows/ci.yml)
[![CodeQL](https://github.com/dev-andrewm/gitscope/actions/workflows/codeql.yml/badge.svg)](https://github.com/dev-andrewm/gitscope/actions/workflows/codeql.yml)

[Open GitScope](https://gitscope.codes)

GitScope collects AI-related repositories from GitHub, classifies them into practical categories, and ranks them using signals such as traction, activity, clarity, and commercial potential. The result is a searchable radar built for product discovery and technical market research rather than a raw GitHub search interface.

## What GitScope Does

- Discovers repositories across AI agents, RAG, developer tools, infrastructure, and vertical applications.
- Produces an explainable score with supporting signals, risks, and an actionable insight.
- Provides search, category, language, score, sorting, and watchlist filters.
- Persists a private watchlist for each authenticated user.
- Uses passwordless access codes delivered by email.
- Supports Portuguese, English, and Spanish.
- Shows when the dataset was last synchronized and degrades gracefully when GitHub is unavailable.

## Architecture

```mermaid
flowchart LR
  GitHub[GitHub API] --> Cron[Scheduled sync worker]
  Cron --> Analysis[Validation, classification, and scoring]
  Analysis --> Postgres[(PostgreSQL)]
  Browser[React client] --> API[Express API]
  API --> Cache[In-memory cache]
  Cache --> Postgres
  API --> Resend[Resend email]
```

User searches never call GitHub in real time. A background job collects and updates repositories every six hours, while the application serves search, filters, project details, and watchlists from cache and PostgreSQL. Existing database records remain available if a GitHub synchronization fails or reaches its rate limit threshold.

## Technology

| Area | Stack |
| --- | --- |
| Frontend | React 19, Vite, CSS |
| Backend | Node.js, Express 5 |
| Database | PostgreSQL 16, `pg` |
| Validation | Zod |
| Authentication | Email OTP, hashed sessions, secure cookies |
| Email | Resend |
| Testing | Vitest, MSW, pg-mem |
| Deployment | Render Blueprint, Web Service, Cron Job, PostgreSQL |

## Local Development

### Requirements

- Node.js `20.19+` or `22.12+`
- npm
- Docker and Docker Compose

### 1. Install dependencies

```bash
npm install
```

### 2. Start PostgreSQL

```bash
docker compose up -d
```

### 3. Configure the environment

Create a local `.env` file. It is ignored by Git.

```dotenv
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/gitscope
AUTH_SECRET=replace-with-a-long-random-value
APP_ORIGIN=http://localhost:5173

# Required only for GitHub synchronization
GITHUB_TOKEN=

# Optional locally; without these, login codes are written to the API console
RESEND_API_KEY=
AUTH_EMAIL_FROM=
```

Never commit real credentials. Production secrets must be configured through the hosting provider.

### 4. Prepare the database

```bash
npm run db:migrate
npm run db:seed:sample
```

The sample seed is optional, but it provides a useful local dataset without consuming GitHub API requests.

### 5. Start the application

Run the API and frontend in separate terminals:

```bash
npm run dev:api
```

```bash
npm run dev
```

Open `http://localhost:5173`. In local development, when Resend is not configured, the temporary login code appears in the API terminal.

## GitHub Synchronization

Set `GITHUB_TOKEN` and run:

```bash
npm run sync:github:ai-broad
```

The sync is idempotent: repository data and daily snapshots are inserted or updated through database conflict handling. Incoming GitHub payloads are validated before persistence, and the client applies retries, exponential backoff, and rate-limit protection.

For a non-persistent validation run:

```bash
npm run sync:github:ai-broad -- --dry-run
```

## Quality Checks

```bash
npm test -- --run
npm run build
```

Tests cover mapping and validation, synchronization idempotency, authentication, protected routes, persistent quotas, retention, watchlists, filtering, caching, internationalization, and responsive layout contracts. Real GitHub requests are not allowed in the test suite.

## Contributing

Contributions are welcome through focused issues and pull requests. Read the [contribution guide](./CONTRIBUTING.md), [Code of Conduct](./CODE_OF_CONDUCT.md), and [security policy](./SECURITY.md) before participating.

## Deployment

The repository includes a [`render.yaml`](./render.yaml) Blueprint that provisions:

- the React and Express web service;
- the PostgreSQL database;
- database migrations before deployment;
- the scheduled GitHub synchronization job.

Secrets such as `GITHUB_TOKEN`, `RESEND_API_KEY`, and `AUTH_EMAIL_FROM` must be entered directly in Render and are never stored in the Blueprint.

The [privacy notice](./PRIVACY.md), [security baseline](./docs/SECURITY_BASELINE.md), [production runbook](./docs/OPERATIONS.md), and [launch checklist](./docs/LAUNCH_CHECKLIST.md) define the current public-operation controls and remaining human verification.

## License

GitScope is available under the [MIT License](./LICENSE).

## Current Status

GitScope is an active product under development. The public application is functional, but scoring rules, repository coverage, quotas, and operational controls will continue to evolve.
