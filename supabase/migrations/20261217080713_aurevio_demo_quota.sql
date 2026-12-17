-- AurevioPro only. Apply this migration exclusively to the dedicated demo project,
-- never to the existing ai-business-command-centre project.
-- No secrets or credentials are stored in this migration.
begin;

create role aurevio_quota_owner nologin nosuperuser nocreatedb nocreaterole noinherit noreplication nobypassrls;
create role aurevio_quota_runtime nologin nosuperuser nocreatedb nocreaterole noinherit noreplication nobypassrls connection limit 10;
grant aurevio_quota_owner to postgres;
create schema aurevio_demo authorization aurevio_quota_owner;
revoke all on schema aurevio_demo from public, anon, authenticated, service_role;
grant usage on schema aurevio_demo to aurevio_quota_runtime;

create table aurevio_demo.quota_periods (
  kind text not null check (kind in ('day','month','visitor')),
  bucket_start date not null,
  visitor_hash text not null default '',
  used integer not null default 0 check (used between 0 and 450),
  primary key (kind, bucket_start, visitor_hash),
  check ((kind = 'visitor' and visitor_hash ~ '^[0-9a-f]{64}$')
      or (kind in ('day','month') and visitor_hash = ''))
);
alter table aurevio_demo.quota_periods owner to aurevio_quota_owner;
alter table aurevio_demo.quota_periods enable row level security;
revoke all on table aurevio_demo.quota_periods from public, anon, authenticated, service_role, aurevio_quota_runtime;

-- The function owner is a NOLOGIN role with privileges only on this private schema,
-- not postgres or service_role. No Data API roles have USAGE or EXECUTE.
-- Direct database role authentication and the explicit EXECUTE grant replace Auth JWTs.
create function aurevio_demo.reserve_request(p_visitor_hash text)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog
set lock_timeout = '2500ms'
as $$
declare
  v_today date := (clock_timestamp() at time zone 'UTC')::date;
  v_month date := date_trunc('month', v_today::timestamp)::date;
  v_month_used integer;
  v_day_used integer;
  v_visitor_used integer;
begin
  if session_user not in ('aurevio_quota_runtime', 'postgres') then
    raise exception 'quota role required' using errcode = '42501';
  end if;
  if p_visitor_hash is null or p_visitor_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'invalid visitor identifier' using errcode = '22023';
  end if;
  -- Serialize all requests in this calendar month. The row lock is held to transaction
  -- commit: the day, month, and visitor checks plus increments are atomic.
  insert into aurevio_demo.quota_periods(kind,bucket_start,visitor_hash,used)
  values ('month',v_month,'',0)
  on conflict do nothing;

  select used into strict v_month_used
  from aurevio_demo.quota_periods
  where kind='month' and bucket_start=v_month and visitor_hash=''
  for update;

  -- Prune old pseudonymous IDs during reservation checks; no raw IP is stored.
  delete from aurevio_demo.quota_periods where kind='visitor' and bucket_start < v_today-1;
  delete from aurevio_demo.quota_periods where kind='day' and bucket_start < v_today-7;
  delete from aurevio_demo.quota_periods where kind='month' and bucket_start < (v_month-interval '3 months')::date;
  if v_month_used >= 450 then return false; end if;
  select coalesce((select used from aurevio_demo.quota_periods
    where kind='day' and bucket_start=v_today and visitor_hash=''),0) into v_day_used;
  if v_day_used >= 30 then return false; end if;
  select coalesce((select used from aurevio_demo.quota_periods
    where kind='visitor' and bucket_start=v_today and visitor_hash=p_visitor_hash),0) into v_visitor_used;
  if v_visitor_used >= 3 then return false; end if;

  update aurevio_demo.quota_periods set used=used+1
    where kind='month' and bucket_start=v_month and visitor_hash='';
  insert into aurevio_demo.quota_periods(kind,bucket_start,visitor_hash,used)
    values ('day',v_today,'',1),('visitor',v_today,p_visitor_hash,1)
    on conflict (kind,bucket_start,visitor_hash)
    do update set used=aurevio_demo.quota_periods.used+1;

  return true;
end;
$$;
alter function aurevio_demo.reserve_request(text) owner to aurevio_quota_owner;
revoke all on function aurevio_demo.reserve_request(text) from public, anon, authenticated, service_role;
grant execute on function aurevio_demo.reserve_request(text) to aurevio_quota_runtime;
-- Login remains disabled until a randomly generated, server-only password is provisioned separately.
alter role aurevio_quota_runtime set statement_timeout = '6s';
alter role aurevio_quota_runtime set lock_timeout = '2500ms';
alter role aurevio_quota_runtime set idle_in_transaction_session_timeout = '8s';

commit;
