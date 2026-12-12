# Car Mod Tracker

Car Mod Tracker is a full-stack vehicle build management application for organizing multiple vehicles and the work planned for each one. Track modification inventory and installed or planned costs, record OBD-II diagnostics, and organize upcoming work into build phases. Authenticated user data keeps each vehicle and its build information associated with its owner.

![Garage Overview showing vehicle builds, costs, and progress](docs/screenshots/garage-overview.jpg)

## Product Tour

### Modification Inventory

![Modification inventory with wishlist parts, categories, and prices](docs/screenshots/mod-inventory.jpg)

Browse a vehicle's modifications by status and category, with item details and costs in one place. Keep planned parts alongside the rest of the build inventory.

### OBD-II Diagnostics

![OBD-II diagnostic record with a trouble code and severity](docs/screenshots/obd-diagnostics.jpg)

Record diagnostic trouble codes, severity, and resolution status for a vehicle. These are user-entered records, not a live connection to vehicle hardware.

### Phased Build Timeline

![Build timeline showing phases, completion status, and modification costs](docs/screenshots/build-timeline.jpg)

Organize modifications into build phases and review each phase's status and associated costs. The timeline reflects the modifications tracked for the vehicle.

## Live Demo

**Live Demo URL:** `[Add a verified production URL here]`

No verified production deployment URL was found in the repository evidence.

## Why I Built It

I wanted a single place to manage my vehicles and track modifications, costs, build progress, diagnostics, photos, and future plans. Car Mod Tracker began as a personal portfolio project that brings those pieces together rather than spreading them across notes, shopping pages, receipts, and memory.

## Key Features

- Multiple-vehicle garage with vehicle switching
- Vehicle entry with manual details or VIN-assisted NHTSA decoding
- Modification inventory with **Wishlist**, **Ordered**, and **Installed** states
- Status and category filtering
- Installed and planned cost summaries derived from modification records
- Build progress calculated from tracked modifications
- Manually entered OBD-II diagnostic records with severity and resolution status
- Build phases and a derived recent-build timeline
- Private vehicle photo upload, replacement, removal, and signed viewing
- Supabase email OTP authentication
- Optional read-only shared build links
- VIN reveal/copy controls and vehicle specification views

The OBD-II area tracks records entered by the user. It is not connected to live vehicle hardware or a live diagnostic stream.

## Tech Stack

**Frontend**

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS 4
- Custom responsive CSS

**Backend and Database**

- Next.js Server Actions
- Supabase PostgreSQL
- Supabase Row Level Security
- Supabase Storage

**Authentication**

- Supabase Auth
- `@supabase/ssr` cookie-based session handling

**External APIs and Browser Features**

- NHTSA vPIC VIN decoding
- ZXing browser barcode scanning
- Tesseract.js browser OCR for optional modification screenshots

**Testing and Quality**

- Node.js `node:test` unit tests
- ESLint
- Strict TypeScript configuration

**Deployment**

- Next.js build tooling
- Vercel configuration references exist, but the live deployment and deployment chain remain unverified

## Architecture

```text
Browser
  -> Next.js UI
  -> Server Actions
  -> Authentication / validation / authorization
  -> Supabase PostgreSQL / private Storage
  -> UI refresh
```

Next.js pages compose typed data for feature components. Client components use Server Actions for mutations, while actions authenticate the session, validate input, verify ownership, and interact with Supabase. The database also enforces owner access through RLS.

NHTSA vPIC is used separately as an external VIN decoding and vehicle-suggestion source. VIN lookup failures allow the user to continue with manual vehicle entry.

For route maps, data relationships, feature traces, and security details, see [docs/CAR_MOD_TRACKER_TECHNICAL_HANDOFF.md](docs/CAR_MOD_TRACKER_TECHNICAL_HANDOFF.md).

## Security / Data Ownership

- Supabase Auth establishes the current user session.
- Server actions call `getUser()` and independently check record ownership.
- Vehicle, modification, diagnostic, timeline, and sharing queries are owner-scoped.
- PostgreSQL Row Level Security provides database-level access policies.
- Vehicle photos and modification screenshots use private Supabase Storage.
- Private vehicle images are returned through signed URLs with a limited expiry where applicable.
- The public shared-build route uses a restricted database RPC that exposes only curated build information.

These source-level controls have not been independently security audited or verified against a live deployment.

## Engineering Highlights

- **Owner-scoped data access:** Server-side user checks and RLS work together to protect vehicle and child records.
- **Vertical Server Action flow:** UI interactions pass through validated, authenticated server operations that revalidate the affected routes.
- **Derived build and fleet metrics:** Progress and cost totals are calculated from modification rows rather than stored as duplicate totals.
- **Private media lifecycle:** Upload validation, private object keys, signed URLs, database path updates, and cleanup are handled across related operations.
- **VIN validation and fallback:** VIN entry includes format validation, browser barcode support, NHTSA decoding, and manual-entry fallback behavior.
- **Responsive mobile-focused UI:** Source layouts include responsive breakpoints, touch-friendly controls, safe-area-aware spacing, and a mobile Garage-to-Build workflow.

## Current Limitations

- Diagnostic records are manually entered; the application has no live OBD-II hardware or vehicle telematics integration.
- Community/social functionality is not implemented.
- Automated testing coverage is limited to a small set of pure helper tests; browser, action, ownership, and integration testing can be expanded.
- Live deployment configuration, migration application, provider setup, and production behavior remain outside repository verification.
- The repository includes some server actions and components that are not currently reachable from the active UI.

These items describe the current scope and areas for continued development.

## Local Development

### Prerequisites

- Node.js and npm
- A configured Supabase project
- Access to the required environment variables

### Install

```bash
npm install
```

### Environment Variables

Create a local environment file with these names as required by the application:

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
APP_URL
VERCEL_PROJECT_PRODUCTION_URL
VERCEL_URL
NODE_ENV
```

Do not commit secret values or expose `SUPABASE_SERVICE_ROLE_KEY` to client code. No `.env.example` is currently included.

Supabase migration setup instructions are not complete in this repository, and the migration application process remains unverified.

### Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) after the development server starts.

## Project Structure

- `src/app` — App Router pages, layouts, route handlers, and global application CSS.
- `src/components` — Reusable and route-specific UI components.
- `src/actions` — Server-only validation, authentication, ownership, mutation, and data operations.
- `src/lib` — Supabase clients, external integrations, media helpers, and pure calculations.
- `src/types` — Shared database, action, domain, external-payload, and view-model types.
- `supabase/migrations` — PostgreSQL schema, constraints, RLS policies, Storage policies, and SQL functions.
- `docs` — Repository handoff and rebuild documentation.

## What I Learned / Engineering Growth

This project has been my primary hands-on environment for learning full-stack architecture and data flow. It has helped me practice separating UI, state, Server Actions, Supabase data, and shared types while working through real authentication and ownership boundaries.

The application has also been an opportunity to learn relational data modeling, RLS concepts, private media handling, derived calculations, responsive UI implementation, and debugging across connected systems. Continued Git workflow and deployment practice are part of the process, without replacing the need to verify live provider configuration and runtime behavior independently.

## Roadmap

- Expand automated coverage for server actions, authorization, database behavior, and browser workflows
- Complete an accessibility review, including consistent dialog focus and dismissal behavior
- Improve stylesheet maintainability and reduce repeated overrides
- Add Community/social functionality
- Evaluate optional future integrations for live OBD-II hardware or vehicle-health services

## Deep Technical Documentation

See [CAR_MOD_TRACKER_TECHNICAL_HANDOFF.md](docs/CAR_MOD_TRACKER_TECHNICAL_HANDOFF.md) for the detailed architecture, data model, authentication and authorization, feature traces, technical debt, and rebuild curriculum.

## Author / Contact

- **GitHub:** [drevontaylaurent](https://github.com/drevontaylaurent)
- **Project repository:** [car-mod-tracker](https://github.com/drevontaylaurent/car-mod-tracker)
- **Email:** `[Add your email here]`
- **LinkedIn:** `[Add your LinkedIn profile here]`
- **Portfolio:** `[Add your portfolio URL here]`
