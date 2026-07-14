create table if not exists api_usage_daily (
  user_id bigint not null references users(id) on delete cascade,
  usage_date date not null,
  request_count integer not null default 0 check (request_count >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, usage_date)
);

create index if not exists api_usage_daily_date_idx on api_usage_daily (usage_date);
