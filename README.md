# Delight Ventures

Official repository for the Delight Ventures public website and supporting website backend.

**Positioning:** Building Ventures. Connecting Possibilities.

## Current public website

- `index.html` is the production homepage and source of truth.
- The company is presented as a Sierra Leone-first venture company building and operating practical ventures, products and shared digital infrastructure, with an ambition to expand across African markets.
- The operating model is expressed through four pillars: **Build, Connect, Transform and Operate**.
- The portfolio is DVL Connect, EziGo, the Education Division (E-School and EduBridge Africa as separate products), and Ecofarms.
- Consultancy & Implementation is a selective company-level capability, not a separate venture.
- The public site does not advertise the superseded generic business-registration, website/app development, IT support or digital-marketing service catalogue.
- `ventures.html` provides the focused portfolio overview.
- `dvl-rebranded.html` is retained as a legacy/reference file and is not the production homepage.

## Website backend

The existing enquiry form and Supabase backend are preserved. The backend includes:

- `contact_messages`, `contact_replies`, `website_leads`, `lead_activity`, `subscribers`, `website_settings` and `contact_submission_limits`.
- `contact-message` Edge Function.
- Rate limiting and honeypot protection.
- Automatic lead creation and enquiry reference numbers.
- Resend transactional email integration (real delivery requires production secrets).

No database schema, live data or secrets are changed by the website alignment work.

## Client conversion pipeline

The operational lead pipeline supports:

`New → Qualified → Contacted → Consultation → Quotation → Approved → In Delivery → Payment Pending → Completed → Follow-up`

`Converted` and `Lost` remain available as commercial outcome states. Lead status changes are recorded in `lead_activity`.

## Repository structure

```text
.
├── index.html                 # production public website
├── ventures.html              # portfolio overview
├── dvl-rebranded.html         # legacy/reference website file
├── assets/
├── docs/
├── supabase/
│   ├── config.toml
│   ├── functions/
│   └── migrations/
├── .env.example
└── vercel.json
```

## Deployment

The public website is static and is intended to deploy from `main` to the connected Vercel project. Confirm the repository/project mapping and production domain before any production deployment.

The Delight Management Hub is a separate private internal operating system. It must not be advertised or exposed as part of the public website unless DVL explicitly decides to launch it publicly.
