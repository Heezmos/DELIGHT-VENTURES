# Delight Ventures

Official repository for the Delight Ventures public website and supporting website backend.

**Positioning:** Building Ventures. Connecting Possibilities.

## Current production scope

### Public website
- Premium Delight Ventures website (`index.html`)
- Two service divisions and the group portfolio:
  - Business & Compliance Services
  - Digital Solutions & Systems
- Portfolio: DVL Connect, EziGo, Education Division (E-School and EduBridge Africa), and Ecofarms; Consultancy & Implementation is a selective company-level capability
- Service-level exploration and enquiry prefilling for the exact services offered by DVL
- About, process, case studies, insights, sectors and contact sections
- Responsive desktop/tablet/mobile layout
- Live contact form connected to the Supabase `contact-message` Edge Function

`index.html` is the production source of truth for the public website. `dvl-rebranded.html` is retained as a legacy design/reference file and should not be treated as the current production page.

### Website backend
Supabase project: **Delight Ventures Platform**

The website backend includes:
- `contact_messages`
- `contact_replies`
- `website_leads`
- `lead_activity`
- `subscribers`
- `website_settings`
- `contact_submission_limits`
- automatic lead creation from website enquiries
- enquiry reference numbers
- rate limiting and honeypot protection
- `contact-message` Edge Function
- Resend transactional-email integration (requires production secrets for real email delivery)

### Client conversion pipeline
The operational lead pipeline supports:

`New → Qualified → Contacted → Consultation → Quotation → Approved → In Delivery → Payment Pending → Completed → Follow-up`

`Converted` and `Lost` remain available as commercial outcome states. Lead records can also carry quotation details, assignment, follow-up scheduling and key delivery timestamps. Status changes are recorded automatically in `lead_activity`.

## Repository structure

```text
.
├── index.html                 # current production public website
├── dvl-rebranded.html         # legacy/reference website file
├── assets/
│   └── dvl-phase3-conversion.js
├── docs/
├── supabase/
│   ├── config.toml
│   ├── functions/
│   └── migrations/
├── .env.example
└── vercel.json
```

## Environment configuration

The website backend uses these server-side Supabase Edge Function secrets:

```text
RESEND_API_KEY=
DVL_INBOX_EMAIL=
DVL_FROM_EMAIL=
CONTACT_RATE_SALT=
```

The repository only contains example/non-secret values. Confirm the real inbox and sender identities in Supabase before production email delivery is relied upon.

## Deployment

The public website is static and can be deployed from `main` to Vercel. GitHub Pages is also configured from `main` and provides a deployment of the public site.

Production changes should be made carefully against `main` and should not leave temporary transformation workflows in the production branch.

## Delight Hub

The Delight Management Hub is a separate private internal operating system. It must not be advertised or exposed as part of the public website unless DVL explicitly decides to launch it publicly. Its architecture notes are documented under `docs/DELIGHT-HUB.md`.
