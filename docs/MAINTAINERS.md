# Maintainer Guide

This guide defines repository permissions and review responsibilities. Access is granted according to demonstrated need and may be removed when it is no longer required.

## Permission Model

| Participant | Recommended access | Responsibilities |
| --- | --- | --- |
| External contributor | No repository permission; fork and pull request | Follow contribution rules and respond to review |
| Recurring contributor | Triage | Help classify issues without merging or changing settings |
| Collaborator | Write | Work through branches and pull requests; never bypass review routinely |
| Maintainer | Maintain | Review, label, merge, manage releases, and coordinate incidents |
| Repository owner | Admin | Manage security, rulesets, secrets, billing, integrations, and emergency recovery |

Production access is separate from GitHub repository access. Write access does not imply access to Render, PostgreSQL, Resend, GitHub tokens, user data, DNS, or billing.

## Access Requirements

- Enable two-factor authentication on GitHub before receiving elevated access.
- Use an individual account; shared accounts are prohibited.
- Request only the minimum role needed for current work.
- Never share production credentials through GitHub issues, pull requests, or chat.
- Review access when a collaborator changes role or becomes inactive.

## Review Ownership

`CODEOWNERS` identifies the maintainer review required for sensitive areas. Reviewers should verify behavior, tests, security boundaries, database compatibility, deployment impact, and documentation rather than approving based only on a green diff.

## Merge Policy

- Require a pull request, passing checks, resolved conversations, and at least one approval.
- Require code-owner review for authentication, backend, database, sync, deployment, and workflow changes.
- Prefer squash merge and a Conventional Commit pull request title.
- Do not force push or delete `main`.
- Do not use administrator bypass for normal development.

Emergency changes must still be documented and followed by a reviewed pull request or incident record as soon as the service is stable.

## Repository Merge Settings

Configure the GitHub repository to:

- allow squash merging;
- disable merge commits and rebase merging;
- use the pull request title as the default squash commit message;
- automatically delete head branches after merge.

These settings define a linear, one-change-per-pull-request history. Branch rules and required checks are configured separately as part of the protected-branch policy.

## Sensitive Operations

Only the repository owner or an explicitly designated maintainer may rotate credentials, change DNS, modify Render services, access production data, alter branch protections, or publish a security advisory.
