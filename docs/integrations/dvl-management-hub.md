# DVL Website → Management Hub lead integration

## Scope
Forward new public website contact enquiries and corresponding lead-created events into the private Management Hub. The existing contact_messages insert remains the source of truth and existing website_leads automation remains unchanged.

## Data protection
The outbox contains only enquiry reference, service-interest category, source, lead status and consent-recorded flag. It never exports visitor name, email, phone, organization, IP hash, user-agent or message body. The event is operational lead evidence, not a financial transaction.

## Components
- Migration: `supabase/migrations/20261202200000_dvl_website_management_event_outbox.sql`
- Trigger: after insert on `public.contact_messages`
- Atomic claim function: `dvl_website_private.claim_management_events`
- Dispatcher: `supabase/functions/dvl-website-management-dispatch/index.ts`
- Receiver: `https://ixympztcuhbxvgzfgckh.supabase.co/functions/v1/dvl-event-ingest`

Each contact submission emits stable `enquiry.created` and `lead.created` event IDs. Outbox RLS is enabled, browser roles have no access, and only service_role may claim/update. Worker batches are 20 with a 12-attempt cap.

## Required Edge Function secrets
- `DVL_WEBSITE_DISPATCH_SECRET`
- `DVL_WEBSITE_SOURCE_TOKEN`
- `DVL_EVENT_INGEST_URL` = `https://ixympztcuhbxvgzfgckh.supabase.co/functions/v1/dvl-event-ingest`

Supabase supplies `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. Do not put these values in source control or browser-visible environment variables.

## Activation
Review and merge the PR, apply the migration to the actual website Supabase project, deploy the dispatcher, provision the three secrets, register only the SHA-256 source-token hash in Management Hub, then test synthetic accepted/replay/invalid-token requests. Schedule invocations from a trusted server. No live delivery is activated by this change.
