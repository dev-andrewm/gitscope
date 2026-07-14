# Contributing to GitScope

Thank you for helping improve GitScope. This guide defines the minimum workflow and quality requirements for every contribution.

By participating, you agree to follow the [Code of Conduct](./CODE_OF_CONDUCT.md).

## Before You Start

- Read the [README](./README.md) and run the project locally.
- Search existing issues and pull requests before opening a duplicate.
- Open an issue before starting a substantial feature, architecture change, database migration, or behavior change.
- Do not disclose vulnerabilities in public issues. Follow the [security policy](./SECURITY.md).

Small documentation corrections and narrowly scoped bug fixes may be submitted directly as pull requests.

## Development Setup

Follow the local setup in the [README](./README.md#local-development). Install locked dependencies with `npm ci`, start PostgreSQL, run migrations, and use the sample seed when GitHub data is unnecessary.

Never use production credentials or production user data in development or tests.

## Branches

External contributors should fork the repository. Collaborators with write access must still create a branch and open a pull request.

Use one of these prefixes:

- `feat/short-description`
- `fix/short-description`
- `refactor/short-description`
- `test/short-description`
- `docs/short-description`
- `chore/short-description`
- `ci/short-description`
- `build/short-description`
- `perf/short-description`
- `revert/short-description`

Do not commit directly to `main`.

Branch names must use lowercase letters, numbers, dots, underscores, hyphens, or additional path separators. Dependabot and Renovate branches are exempt from the human branch-prefix rule.

## Commits

Use Conventional Commits with an imperative, focused subject:

```text
feat(filters): add repository age filter
fix(auth): reject consumed login codes
test(sync): cover rate-limit fallback
docs: clarify local database setup
ci: update pull request checks
build(deps): update Express
```

Each commit should represent one coherent change, avoid unrelated formatting, and leave the project in a testable state. Do not commit generated output, dependencies, environment files, database dumps, credentials, or personal data.

## Engineering Rules

- Keep business logic out of Express routes; routes validate transport concerns and call services.
- Access persistence through repositories and adapters instead of spreading database conditions through the application.
- Validate external GitHub payloads and ingestion boundaries with Zod.
- Keep synchronization idempotent and preserve database conflict handling.
- Do not make real GitHub API calls in tests; use MSW and committed contract fixtures.
- Add or update tests for every behavioral change and bug fix.
- Keep canonical category and insight values stable across localization.
- Add translations for Portuguese, English, and Spanish when introducing user-facing text.
- Implement schema changes through migrations that are safe to apply once in production.
- Never weaken authentication, origin validation, rate limiting, secret handling, or stale-data fallback without explicit security review.

## Required Checks

Run before opening a pull request:

```bash
npm test -- --run
npm run build
```

Changes to dependencies should also run:

```bash
npm audit --audit-level=moderate
```

## Pull Requests

Keep pull requests focused on one problem. Complete the pull request template and include:

- the problem and the reason for the change;
- the implementation approach and important tradeoffs;
- tests executed and relevant results;
- screenshots for desktop and mobile UI changes;
- migration, security, privacy, deployment, or compatibility impact;
- linked issues using `Closes #123` when appropriate.

As a default review target, keep the pull request under approximately 400 changed lines excluding generated lockfiles, fixtures, migrations, and mechanical renames. Larger changes should be split when that can be done without creating unsafe intermediate states. If a larger pull request is necessary, explain why in its description.

Draft pull requests are welcome for early technical feedback. A pull request is ready for review only when required checks pass, the description is complete, and no known work remains hidden from reviewers.

## Review and Merge

- At least one maintainer approval is required.
- Code-owner approval is required for sensitive areas.
- All review conversations must be resolved.
- New commits after approval may require another review.
- The preferred strategy is squash merge with a Conventional Commit pull request title.
- The source branch should be deleted after merge.

Maintainers may request a smaller scope, additional tests, migration changes, security analysis, or documentation before approval. See the [maintainer guide](./docs/MAINTAINERS.md) for repository permissions and responsibilities.
