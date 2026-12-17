-- Private AurevioPro trial only. Never apply to Command Centre.
begin;
create role aurevio_preview_runtime nologin nosuperuser nocreatedb nocreaterole noinherit noreplication nobypassrls connection limit 5;
grant usage on schema aurevio_demo to aurevio_preview_runtime;
create table aurevio_demo.preview_trial (
  singleton boolean primary key default true check (singleton),
  used integer not null default 0 check (used between 0 and 3),
  expires_at timestamptz not null
);
insert into aurevio_demo.preview_trial(singleton, used, expires_at)
values (true,0,clock_timestamp()+interval '24 hours');
alter table aurevio_demo.preview_trial owner to aurevio_quota_owner;
alter table aurevio_demo.preview_trial enable row level security;
revoke all on table aurevio_demo.preview_trial from public,anon,authenticated,service_role,aurevio_quota_runtime,aurevio_preview_runtime;
create function aurevio_demo.reserve_preview_request()
returns boolean language plpgsql security definer
set search_path = pg_catalog
set lock_timeout = '2500ms'
as $$
begin
  if session_user not in ('aurevio_preview_runtime','postgres') then
    raise exception 'preview role required' using errcode = '42501';
  end if;
  update aurevio_demo.preview_trial
  set used=used+1
  where singleton and used<3 and clock_timestamp()<expires_at;
  return found;
end;
$$;
alter function aurevio_demo.reserve_preview_request() owner to aurevio_quota_owner;
revoke all on function aurevio_demo.reserve_preview_request() from public,anon,authenticated,service_role,aurevio_quota_runtime;
grant execute on function aurevio_demo.reserve_preview_request() to aurevio_preview_runtime;
revoke all on function aurevio_demo.reserve_request(text) from aurevio_preview_runtime;
alter role aurevio_preview_runtime set statement_timeout = '6s';
alter role aurevio_preview_runtime set lock_timeout = '2500ms';
alter role aurevio_preview_runtime set idle_in_transaction_session_timeout = '8s';
commit;

