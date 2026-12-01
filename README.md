# Delight Ventures — Public Website

This repository contains the public website for Delight Ventures (DVL), a Sierra Leone-first venture company building practical businesses, focused products and shared digital infrastructure, with an ambition to expand across African markets.

## Public website structure

- `index.html` — company overview, purpose, mission and vision, operating model, portfolio summary, approach, portfolio audiences and contact.
- `ventures.html` — detailed portfolio profiles and the relationship between DVL and its ventures.
- `small-business-digital-guide.html` — a public educational resource.
- `dvl-rebranded.html` — legacy URL redirected to the current homepage.

## Company operating model

DVL's business model combines venture building, shared digital infrastructure, and selected consultancy and implementation engagements. Portfolio operations provide group-level strategy, governance and support while each venture retains its own identity. Build, Connect, Transform and Operate describe internal operating disciplines, not four services for sale.

## Portfolio

1. **DVL Connect** — shared digital transaction and systems-integration infrastructure for DVL ventures and external businesses. Not a consumer wallet, remittance, savings, card, payment-collection or financial-management product.
2. **EziGo** — mobility and travel platform focused on rides, flights and tour-guide services.
3. **Education Division** — E-School and EduBridge Africa are separate products under one strategic umbrella, with distinct dashboards, services and data boundaries.
4. **Ecofarms** — agriculture venture focused on practical food production, farmer relationships and digital market access, including Farmers Connect.

Kwik Pay is discontinued/archived. SaloneCare is not presented as an active DVL venture.

## Internal systems

The Delight Management Hub, DVAI and AI Executive Council are internal capabilities and are not part of the public website.

## Enquiry backend

The existing Supabase contact submission integration and lead pipeline are preserved. Website content changes must not modify production database schema, live data or secrets without a separate approved task.

## Deployment

The static website uses `index.html` as its root entry point and is intended for Vercel deployment. Merge to `main` only after the preview has been inspected on desktop and mobile, all links have been checked, and the enquiry form has been tested safely.
