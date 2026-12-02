-- DVL public website -> Management Hub operational lead events.
-- Export category/status metadata only. Never export visitor identity or message content.

create schema if not exists dvl_website_private;
revoke all on schema dvl_website_private from public,anon,authenticated;
grant usage on schema dvl_website_private to service_role;

create table if not exists dvl_website_private.management_event_outbox (
 id bigint generated always as identity primary key,
 event_id text not null unique,
 event_type text not null check(event_type in ('lead.created','enquiry.created')),
 occurred_at timestamptz not null default now(),
 payload jsonb not null check(jsonb_typeof(payload)='object'),
 delivery_status text not null default 'pending'
  check(delivery_status in ('pending','delivered','failed','held')),
 attempts integer not null default 0 check(attempts>=0),
 last_attempt_at timestamptz,
 delivered_at timestamptz,
 last_error text,
 created_at timestamptz not null default now()
);
create index if not exists dvl_website_outbox_pending_idx
 on dvl_website_private.management_event_outbox(created_at)
 where delivery_status in ('pending','failed');
alter table dvl_website_private.management_event_outbox enable row level security;
revoke all on dvl_website_private.management_event_outbox from public,anon,authenticated;
grant all on dvl_website_private.management_event_outbox to service_role;

create or replace function dvl_website_private.queue_management_lead_event()
returns trigger language plpgsql security definer set search_path='' as $$
declare
 meta jsonb;
begin
 meta:=jsonb_strip_nulls(jsonb_build_object(
  'lead_reference',new.reference_no,
  'service_interest',left(coalesce(new.service_interest,'unspecified'),160),
  'source',left(coalesce(new.source,'website'),40),
  'status',new.status::text,
  'consent_recorded',new.consent
 ));
 insert into dvl_website_private.management_event_outbox(event_id,event_type,occurred_at,payload)
 values
 ('dvl-website:enquiry:'||new.id::text,'enquiry.created',new.created_at,meta),
 ('dvl-website:lead:'||new.id::text,'lead.created',new.created_at,meta)
 on conflict(event_id) do nothing;
 return new;
end; $$;
revoke all on function dvl_website_private.queue_management_lead_event() from public,anon,authenticated;

drop trigger if exists dvl_website_management_lead_event on public.contact_messages;
create trigger dvl_website_management_lead_event
after insert on public.contact_messages
for each row execute function dvl_website_private.queue_management_lead_event();

create or replace function dvl_website_private.claim_management_events(p_limit integer default 20)
returns table(id bigint,event_id text,event_type text,occurred_at timestamptz,payload jsonb,attempts integer)
language plpgsql security definer set search_path='' as $$
begin
 return query with candidates as (
  select o.id from dvl_website_private.management_event_outbox o
  where o.delivery_status in ('pending','failed') and o.attempts<12
  order by o.created_at for update skip locked
  limit greatest(1,least(coalesce(p_limit,20),50))
 )
 update dvl_website_private.management_event_outbox o
 set attempts=o.attempts+1,last_attempt_at=now(),last_error=null
 from candidates c where o.id=c.id
 returning o.id,o.event_id,o.event_type,o.occurred_at,o.payload,o.attempts;
end; $$;
revoke all on function dvl_website_private.claim_management_events(integer) from public,anon,authenticated;
grant execute on function dvl_website_private.claim_management_events(integer) to service_role;

comment on table dvl_website_private.management_event_outbox is
 'Private DVL website lead/enquiry event outbox. No visitor PII or message body; not financial data.';
