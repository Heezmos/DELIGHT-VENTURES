# Delight Ventures

Official public website repository for **Delight Ventures (DVL)**.

Delight Ventures is a Sierra Leone-founded venture company focused on building and growing businesses. The company develops its own ventures and undertakes selected client engagements in digital infrastructure, systems integration, consultancy and implementation.

## Public website

- `index.html` — main company website and enquiry form.
- `ventures.html` — portfolio overview and venture descriptions.
- `dvl-rebranded.html` — retained legacy/reference page; not the current website.

## Company structure represented on the website

### Ventures
- **EziGo** — mobility and travel platform.
- **E-School** — standalone school management system venture.
- **Ecofarms** — agriculture venture focused on production, farmer relationships and market access.

### Client services
- **DVL Connect** — digital infrastructure and systems integration service offered to clients. It is not a portfolio venture.
- **Consultancy & Implementation** — selective advisory and implementation engagements.

EduBridge Africa is not presented as a DVL portfolio venture on the public website. There is no Education Division.

## Contact form

The public enquiry form in `index.html` continues to use the existing Supabase Edge Function endpoint:

`https://ialobcshxbesmncngixx.supabase.co/functions/v1/contact-message`

The request payload and existing form handling are retained as part of this website update. No database schema changes are included in this branch.

## Design system

Both public pages use a shared visual system:
- Navy, slate blue, white and pale blue-grey palette.
- Inter typography.
- Consistent navigation, buttons, spacing, borders and responsive behaviour.
- Accessible keyboard focus styles and reduced-motion support.

## Deployment and release

The intended public website source is maintained in this repository. Changes should be reviewed on the rebuild branch and previewed before merging into the production branch. A successful source commit or CI status does not by itself confirm that the live website has been visually tested or deployed.

## Scope

This repository is for the public-facing Delight Ventures website. The internal Delight Management Hub and individual venture applications are separate projects and should not be represented as public DVL services or ventures unless the company formally changes its positioning.
