# DVL public website alignment

## Purpose
Bring the public website into line with the current Delight Ventures strategy and portfolio. The website is the external company presentation; it is not the internal Management Hub.

## Approved company positioning
Delight Ventures is a Sierra Leone-first venture company building and operating practical ventures, products and shared digital infrastructure, with an ambition to expand across African markets.

## Current portfolio presentation
- **DVL Connect** — shared digital transaction and systems-integration infrastructure for DVL ventures and external businesses. Not a consumer wallet, remittance product, payment-collection product or financial-management service.
- **EziGo** — mobility and travel platform focused on rides, flights and tour-guide services.
- **Education Division** — parent division for two separate products: E-School and EduBridge Africa. They must retain separate product experiences, dashboards and data boundaries.
- **Ecofarms** — agriculture venture, including its farmer and market-access work.
- **Consultancy & Implementation** — selective company-level capability, not a separate owned venture. Avoid duplicating generic IT, website, app, digital-marketing and automation services already supplied by other providers.

Kwik Pay is discontinued/archived and must not be presented as an active product. SaloneCare status and ownership are unconfirmed; do not advertise it as an active DVL venture without a founder decision.

## Website priorities
1. Present the Delight Ventures name and approved positioning consistently in page title, metadata, navigation, hero, about, portfolio, contact, footer and legal/privacy copy.
2. Explain the portfolio accurately without claiming products are live where they are still in development.
3. Separate owned ventures from company-level consultancy.
4. Present the operating model through Build, Connect, Transform and Operate. Keep external consultancy selective and avoid advertising generic services that overlap with third-party providers.
5. Preserve the existing enquiry backend, rate limiting, honeypot and lead-creation pipeline. Do not change database schema or secrets as part of a visual/content rebrand.
6. Keep the internal Management Hub private and do not expose its routes or administration surface publicly.
7. Verify every portfolio link and enquiry flow before release.

## Release gates
- Review all public-facing copy, metadata, logos and old brand references.
- Confirm the homepage no longer presents the superseded business-registration, generic website/app, IT-support or digital-marketing catalogue.
- Confirm the existing Supabase enquiry submission path remains intact and the updated enquiry categories reflect the DVL portfolio.
- Check mobile and desktop layouts.
- Verify all venture links point to the correct current pages.
- Test enquiry submission and duplicate-submit handling in a safe preview environment.
- Confirm the Vercel project/repository mapping before deployment.
- Production release only after founder review.
