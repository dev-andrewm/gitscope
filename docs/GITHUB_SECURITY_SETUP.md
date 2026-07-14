# GitHub Security Setup

The repository stores the desired `main` ruleset in [`.github/rulesets/main.json`](../.github/rulesets/main.json). GitHub does not apply this file automatically.

## Main Ruleset

As a repository administrator:

1. Open **Settings > Rules > Rulesets**.
2. Select **New ruleset > Import a ruleset**.
3. Import `.github/rulesets/main.json` and keep enforcement set to **Active**.
4. Confirm the target is the default branch and the bypass list is empty.
5. Confirm pull requests require one approval, CODEOWNERS, dismissal of stale approvals, approval of the latest push, and resolved conversations.
6. Confirm only squash merge is permitted and checks `test` and `build` are required with strict updates.
7. Confirm branch deletion and non-fast-forward updates are blocked.

Do not activate the approval and CODEOWNERS requirements until at least one additional trusted maintainer with write access can review changes from `@dev-andrewm`. Otherwise, owner-authored pull requests cannot satisfy independent approval without weakening the rule.

## Repository Settings

Under **Settings > General > Pull Requests**, allow only squash merging, use the pull request title as the squash message, and enable automatic branch deletion.

Under **Settings > Advanced Security**:

- enable Dependabot alerts and security updates;
- confirm Dependabot version updates detected `.github/dependabot.yml`;
- enable Secret Protection and push protection when available for the repository visibility and plan;
- confirm CodeQL results appear under code scanning after the workflow runs;
- enable private vulnerability reporting.

Public repositories receive GitHub secret scanning for supported provider patterns. Push protection and advanced patterns still depend on repository settings and plan availability.

## Verification

Create a temporary branch and pull request. Verify that:

- direct pushes to `main` are rejected;
- `test` and `build` are required;
- one independent approval is required;
- a new commit dismisses an old approval;
- unresolved conversations block merge;
- force pushes and branch deletion are rejected;
- the merged pull request uses one squash commit and its branch is deleted.
