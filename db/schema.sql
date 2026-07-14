create table repositories (
  id bigserial primary key,
  project_key text not null unique,
  github_id bigint not null unique,
  full_name text not null unique,
  owner_login text not null,
  repo_name text not null,
  html_url text not null,
  description text,
  language text,
  topics jsonb not null default '[]'::jsonb,
  default_branch text,
  stars_count integer not null default 0,
  forks_count integer not null default 0,
  open_issues_count integer not null default 0,
  watchers_count integer not null default 0,
  subscribers_count integer,
  size_kb integer,
  created_at_github timestamptz,
  updated_at_github timestamptz,
  pushed_at_github timestamptz,
  archived boolean not null default false,
  fork boolean not null default false,
  last_collected_at timestamptz,
  inserted_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index repositories_language_idx on repositories (language);
create index repositories_stars_idx on repositories (stars_count desc);
create index repositories_updated_github_idx on repositories (updated_at_github desc);
create index repositories_topics_gin_idx on repositories using gin (topics);

create table repository_readmes (
  id bigserial primary key,
  repository_id bigint not null references repositories(id) on delete cascade,
  sha text,
  content_text text not null,
  fetched_at timestamptz not null default now(),
  is_current boolean not null default true
);

create unique index repository_readmes_current_idx
  on repository_readmes (repository_id, is_current)
  where is_current = true;

create table repository_snapshots (
  id bigserial primary key,
  repository_id bigint not null references repositories(id) on delete cascade,
  snapshot_date date not null,
  stars_count integer not null,
  forks_count integer not null,
  open_issues_count integer not null,
  watchers_count integer not null,
  pushed_at_github timestamptz,
  unique (repository_id, snapshot_date)
);

create index repository_snapshots_repo_date_idx
  on repository_snapshots (repository_id, snapshot_date desc);

create table repository_classifications (
  id bigserial primary key,
  repository_id bigint not null references repositories(id) on delete cascade,
  category text not null,
  confidence numeric(5,4) not null,
  reasons jsonb not null default '[]'::jsonb,
  classifier_version text not null,
  classified_at timestamptz not null default now()
);

create index repository_classifications_repo_idx
  on repository_classifications (repository_id, classified_at desc);
create unique index repository_classifications_repo_version_idx
  on repository_classifications (repository_id, classifier_version);

create table repository_scores (
  id bigserial primary key,
  repository_id bigint not null references repositories(id) on delete cascade,
  traction_score integer not null,
  activity_score integer not null,
  clarity_score integer not null,
  commercial_score integer not null,
  total_score integer not null,
  insight text not null,
  insight_note text,
  score_reasons jsonb not null default '[]'::jsonb,
  commercial_signals jsonb not null default '[]'::jsonb,
  risk_flags jsonb not null default '[]'::jsonb,
  scoring_version text not null,
  scored_at timestamptz not null default now()
);

create index repository_scores_repo_idx
  on repository_scores (repository_id, scored_at desc);
create index repository_scores_total_idx on repository_scores (total_score desc);
create unique index repository_scores_repo_version_idx
  on repository_scores (repository_id, scoring_version);

create table users (
  id bigserial primary key,
  email text not null unique,
  email_verified_at timestamptz,
  last_login_at timestamptz,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table auth_login_codes (
  id bigserial primary key,
  email text not null,
  code_hash text not null,
  expires_at timestamptz not null,
  consumed_at timestamptz,
  attempts integer not null default 0,
  request_ip text,
  user_agent text,
  created_at timestamptz not null default now()
);

create index auth_login_codes_email_expires_idx
  on auth_login_codes (email, expires_at desc);

create table auth_sessions (
  id bigserial primary key,
  user_id bigint not null references users(id) on delete cascade,
  token_hash text not null unique,
  csrf_token_hash text,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  request_ip text,
  user_agent text,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

create index auth_sessions_user_idx on auth_sessions (user_id);
create index auth_sessions_expires_idx on auth_sessions (expires_at);

create table watchlist_items (
  id bigserial primary key,
  user_id bigint not null references users(id) on delete cascade,
  repository_id bigint not null references repositories(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, repository_id)
);

create table api_usage_daily (
  user_id bigint not null references users(id) on delete cascade,
  usage_date date not null,
  request_count integer not null default 0 check (request_count >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, usage_date)
);

create index api_usage_daily_date_idx on api_usage_daily (usage_date);

create table collection_jobs (
  id bigserial primary key,
  job_type text not null,
  status text not null,
  niche text,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  metadata jsonb not null default '{}'::jsonb
);
