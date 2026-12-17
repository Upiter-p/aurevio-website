-- Separate protected dialogue test; prior voice and text trial counters unchanged.
begin;
create table aurevio_demo.voice_dialog_trial (
  singleton boolean primary key default true check (singleton),
  used integer not null default 0 check (used between 0 and 3),
  expires_at timestamptz not null
);
insert into aurevio_demo.voice_dialog_trial(singleton,used,expires_at)
values (true,0,least(clock_timestamp()+interval '24 hours',(select expires_at from aurevio_demo.preview_trial where singleton)));
alter table aurevio_demo.voice_dialog_trial owner to aurevio_quota_owner;
alter table aurevio_demo.voice_dialog_trial enable row level security;
revoke all on table aurevio_demo.voice_dialog_trial from public,anon,authenticated,service_role,aurevio_quota_runtime,aurevio_preview_runtime;
create function aurevio_demo.reserve_voice_dialog_preview_request()
returns boolean language plpgsql security definer
set search_path = pg_catalog
set lock_timeout = '2500ms'
as $$
begin
 if session_user not in ('aurevio_preview_runtime','postgres') then
    raise exception 'preview role required' using errcode = '42501';
 end if;
 update aurevio_demo.voice_dialog_trial
 set used=used+1
 where singleton and used<3 and clock_timestamp()<expires_at;
 return found;
end;
$$;
alter function aurevio_demo.reserve_voice_dialog_preview_request() owner to aurevio_quota_owner;
revoke all on function aurevio_demo.reserve_voice_dialog_preview_request() from public,anon,authenticated,service_role,aurevio_quota_runtime;
grant execute on function aurevio_demo.reserve_voice_dialog_preview_request() to aurevio_preview_runtime;
commit;
