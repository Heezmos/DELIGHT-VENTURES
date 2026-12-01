# DVL public website — strategy and release specification

## Purpose
The public website is the external company presentation for Delight Ventures. It must explain the company, its strategy, operating model and venture portfolio with enough substance for visitors to understand what DVL is building and how its businesses relate.

The public website is not the internal Delight Management Hub. It must not expose internal DVAI or AI Executive Council capabilities.

## Approved company positioning
Delight Ventures is a Sierra Leone-first venture company building and operating practical ventures, products and shared digital infrastructure, with an ambition to expand across African markets.

DVL is not to be positioned as a generic digital agency, a service marketplace or a holding-company brand. Its primary identity is a venture company.

## Operating model
Build, Connect, Transform and Operate describe how DVL develops and supports its portfolio. They are company operating disciplines, not four services for sale.

- **Build:** develop focused ventures and products around defined needs and users.
- **Connect:** develop shared infrastructure that connects systems, data and workflows.
- **Transform:** improve how ventures work through data, technology and better processes.
- **Operate:** provide company-level direction, governance, accountability and performance oversight.

## Portfolio
- **DVL Connect:** shared digital transaction and systems-integration infrastructure for DVL ventures and external businesses. It is not a consumer wallet, remittance, savings, card, payment-collection or financial-management product.
- **EziGo:** mobility and travel platform focused on rides, flights and tour-guide services. Seacoach is not part of the current service scope.
- **Education Division:** parent division for E-School and EduBridge Africa. They are separate products with distinct users, dashboards, services and data boundaries.
- **Ecofarms:** agriculture venture focused on practical food production, farmer relationships and digital market access, including Farmers Connect.

Kwik Pay is discontinued/archived and must not be presented as an active product. SaloneCare status and ownership are unconfirmed; do not advertise it as an active DVL venture without a founder decision.

Consultancy & Implementation is a company capability, not an owned venture. DVL offers selected strategic, business and technology advisory and implementation engagements that complement its ventures and shared infrastructure. It is not positioned as a general-purpose website, app, IT-support or digital-marketing agency.

## Website content standard
- Explain what the company is, why it exists, where it is focused and how it creates value.
- Give each venture a meaningful profile: purpose, intended users, focus areas and relationship to DVL.
- Distinguish current scope from future ambition. Do not imply a product is fully launched or commercially proven without verification.
- Do not invent client lists, testimonials, metrics, investment claims, partner endorsements, operating results or market leadership.
- Use portfolio-specific audiences instead of presenting DVL as a general provider to every type of business.
- Keep internal operating systems and administration surfaces private.
- Do not publish unverified social profile URLs.

## Website backend
Preserve the existing Supabase enquiry integration, rate limiting, honeypot and lead-creation pipeline. Do not change database schema, live data or secrets as part of the public content and design update.

## Release gates
- Review all public-facing copy, metadata, logos, navigation and legacy brand references.
- Confirm that the homepage does not present the superseded generic business-registration, website/app, IT-support or digital-marketing catalogue.
- Confirm the portfolio page contains no discontinued or unconfirmed venture claims.
- Verify every internal and external link, including the enquiry form.
- Check desktop, tablet and mobile layouts.
- Test enquiry submission and duplicate-submit handling in a safe preview environment.
- Confirm the Vercel project/repository mapping before deployment.
- Production release only after founder review.
