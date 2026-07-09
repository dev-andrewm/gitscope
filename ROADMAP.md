# GitScope Roadmap

This roadmap defines the delivery sequence for GitScope as a real GitHub discovery product, not just a static radar UI.

## Status Legend

- `Done`
- `Next`
- `Later`

## Phase 1: Local Radar MVP

Status: `Done`

Scope:

- ship the first React dashboard with project list, ranking and detail panel
- support local API + local sample mode to validate the UX without external dependencies
- add watchlist interactions and a first scoring model

Deliverables:

- React + Vite frontend
- Express API
- list/detail/watchlist flows
- explainable score with insight, signals and risks
- fallback sample dataset for local development

## Phase 2: Persistent Data Layer

Status: `Done`

Scope:

- move from sample-only mode to a real PostgreSQL-backed repository store
- persist repository metadata, classifications, scores, snapshots and watchlist state
- support local migrations and sample seed flows

Deliverables:

- PostgreSQL schema and migration script
- repository snapshots and README storage
- database-backed watchlist
- sample seed and cleanup scripts

## Phase 3: GitHub Ingestion Pipeline

Status: `Done`

Scope:

- ingest real repositories from the GitHub API into the local database
- classify repositories into AI-oriented categories
- calculate score and commercial signals after ingestion

Deliverables:

- GitHub sync script
- configurable query sets
- repository classification pipeline
- repository scoring pipeline

## Phase 4: Search and Triage Quality

Status: `Next`

Scope:

- improve filtering, search clarity and result trust inside the dashboard
- expose more explicit feedback for active filters, loading and empty states
- make the triage flow feel reliable for a real operator workflow

Deliverables:

- clearer search/filter UX
- result count and active filter visibility
- stronger watchlist workflow validation
- better sorting and search relevance tuning

## Phase 5: Broader Repository Coverage

Status: `Next`

Scope:

- expand collection beyond the current manually synced subset
- improve deduplication and query coverage across AI segments
- prepare the dataset to grow without turning the UI into a thin wrapper over raw GitHub search

Deliverables:

- broader ingestion query strategy
- recurring sync strategy
- duplicate and stale-record handling
- better snapshot coverage for growth metrics

## Phase 6: Freshness and Operations

Status: `Later`

Scope:

- move from one-off manual sync into scheduled collection and maintenance jobs
- make freshness visible and operationally manageable
- keep the radar useful without depending on ad hoc manual refreshes

Deliverables:

- scheduled sync jobs
- daily snapshots
- collection logs and error reporting
- freshness metadata in the UI

## Phase 7: Multi-User and Product Hardening

Status: `Later`

Scope:

- evolve from demo-user flows into real user-aware product behavior
- support safer collaboration and persistent decision workflows
- reduce coupling between demo assumptions and production behavior

Deliverables:

- real authentication
- per-user watchlists
- audit-friendly action history
- environment-safe configuration and deployment posture

## Phase 8: Public Product Readiness

Status: `Later`

Scope:

- prepare GitScope to be presented publicly as a polished discovery product
- package the current internal tooling into a coherent user-facing product story

Deliverables:

- public-facing README and positioning
- deployment plan
- onboarding for operators
- product demo dataset and screenshots
