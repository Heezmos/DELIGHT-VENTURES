# Delight Ventures — Public Website

Canonical repository for the Delight Ventures (DVL) public website and its Supabase-backed enquiry service.

## Current company and portfolio language

Delight Ventures is a Sierra Leone-first technology and innovation company focused on broader digital transaction infrastructure, technology-enabled ventures and consultancy.

**Owned ventures**
- EziGo — mobility and travel platform.
- E-School — school management platform. EduBridge is a future module under E-School, not a separate DVL venture.
- Ecofarms — agricultural operations and market-access platform.

**DVL services**
- DVL Connect — digital transaction integration infrastructure/service; it is not a separate owned venture.
- Consultancy and implementation — business analysis, digital transformation, systems implementation and related professional services.

Do not reintroduce retired portfolio labels or consumer-fintech experiments (including Kwik Pay/Osusu) into current website copy or management reporting.

## Production source

- `index.html` is the canonical public landing page.
- `assets/` and `public/` contain website assets.
- `supabase/functions/contact-message/index.ts` handles public enquiry submissions.
- `supabase/functions/reply-contact-message/index.ts` is legacy, schema-incompatible reference code and is **not deployed**. Do not deploy it. Customer replies are managed through the private Management Hub DVAI workflow.
- `supabase/migrations/` contains the website database schema and changes.
- `docs/` contains implementation references for the website and its Hub connection.

Legacy/reference HTML files must not be treated as production source unless explicitly promoted.

## Backend

- Supabase project: **DVL Projects**
- Project ref: `dadjxxjqqprzlroltpra`
- Project URL: `https://dadjxxjqqprzlroltpra.supabase.co`
- Main website data lives in the `public` schema.

The enquiry workflow stores contact messages, creates website leads, records lead activity and applies submission protection. The contact form must use only the public Supabase publishable key in browser code. Service-role credentials and integration tokens remain server-side. External replies must use the Hub's executive approval and audited delivery workflow; do not use the legacy website reply function.

### Management Hub event delivery

Website enquiries are written to `website_hub_reporting_outbox` and dispatched to the DVL Management Hub as `lead.created` events. Delivery is idempotent and recorded in the outbox. The Hub uses its own Supabase project; the website must not write directly into Hub tables.

A successful outbox delivery confirms event intake only. It does not by itself confirm that DVAI generated or delivered a customer response, nor that a consultancy engagement was created. Verify the Hub receipt, prospect record, response status and delivery history separately.

The website-to-Hub connection has successfully delivered a real enquiry event. Full consultancy lifecycle and DVAI response delivery still require end-to-end operational verification.

## Environment and secrets

Supabase Edge Function secrets are configured in the DVL Projects Supabase project. Never commit real values.

Current function configuration may require:
- `RESEND_API_KEY`
- `DVL_INBOX_EMAIL`
- `DVL_FROM_EMAIL`
- `CONTACT_RATE_SALT`

The Hub integration configuration and source token are stored server-side in `website_hub_integration_config`. Do not expose the source token, Hub service-role key or any service-role key in browser code, repository files, logs or public documentation.

## Deployment and release procedure

1. Make changes on a feature branch or a narrowly scoped, reviewed change.
2. Verify the affected website flow and Supabase migration before release.
3. Keep secrets out of Git; confirm the correct production environment and Edge Function secrets.
4. Merge the approved change to `main`.
5. Deploy the existing production website from the canonical repository; do not create a duplicate Vercel project.
6. Verify the deployed page, enquiry submission, database record, outbox delivery and Hub receipt.
7. Record the commit, deployment URL, test result and any remaining limitation.

Do not report a release as complete based only on a successful build or a successful event enqueue. Production acceptance requires the full user journey to be verified.
