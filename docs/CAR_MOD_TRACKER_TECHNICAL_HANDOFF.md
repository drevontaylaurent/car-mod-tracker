# Car Mod Tracker — Technical Handoff & Manual Rebuild Curriculum

**Audit type:** Read-only source, configuration, and migration review  
**Evidence cutoff:** Repository contents available during this audit  
**Repository change for this handoff:** This document only  

## Evidence labels

- **VERIFIED** — directly confirmed in repository code, configuration, or SQL.
- **UNVERIFIED** — needs production, provider-dashboard, network, or runtime access.
- **RECOMMENDATION** — a suggested practice, not a claim about current behavior.
- **LEARNING EXERCISE** — something to build or explain while learning.

This audit read the application source, package/configuration files, three unit-test files, and all 14 SQL migrations. It did **not** inspect `.env.local`, reveal secret values, connect to Supabase or NHTSA, use an authenticated browser session, run tests/lint/type-check/build, apply migrations, or inspect live GitHub/Vercel settings. Those limits matter: source code can show intended behavior, but cannot prove a production service is configured or a workflow succeeds.

---

## 1. Executive summary

Car Mod Tracker is a private, account-based vehicle-build tracker. A builder can keep a garage of vehicles, record modifications and their Wishlist / Ordered / Installed status, track build costs and progress, manually record diagnostic codes, organize modifications into build phases, add a vehicle photo, decode VIN details, and optionally share a read-only build link. The app combines a Next.js interface with Supabase Auth, PostgreSQL, private object storage, server-side validation, and owner-specific database policies; it is therefore more than a static dashboard.

### Product and users

- **Problem solved:** Vehicle-build information can be scattered across shopping pages, notes, receipts, and memory. The app puts vehicle identity, parts, status, spending, and planned work in one place.
- **Intended users:** People tracking one or more personal vehicle builds.
- **Primary journeys:**
  1. Sign in or create a garage using an email verification code.
  2. Add a vehicle manually or start with a VIN; review decoded details and optionally attach a photo.
  3. Select a vehicle in the Garage and open its build.
  4. Add one or more modifications, optionally import product screenshots for OCR-assisted drafts, then review and save.
  5. Update modification details/status, filter inventory, and inspect costs/progress.
  6. Record and resolve manually entered diagnostic records; organize parts into planned phases.
  7. Edit vehicle identity/media, view Specs & VIN, or enable a read-only share link.

### What appears implemented in source

- Vehicle CRUD, VIN uniqueness per user, VIN decoding, manual Make/Model suggestions, and barcode scanning.
- Mod CRUD and batch creation, status/category filtering, purchase links, status-derived totals, and optional OCR-assisted batch drafts.
- Build progress, fleet progress, and cost calculations.
- Vehicle photo upload/replacement/removal, private storage, signed URLs, and a labelled illustrative fallback when a personal photo is absent.
- Manual diagnostic-record CRUD actions, status/severity presentation, and a Build Timeline with phase creation, editing, assignment, and metrics.
- Cookie-based Supabase sessions, route gating, repeated server-side identity/ownership checks, and SQL RLS policies.
- Public, read-only shared-build retrieval that returns a deliberately limited set of information.

### What is incomplete or not established

- **UNVERIFIED:** The deployed site, its current production data, production Supabase schema/policies, SMTP/OTP setup, NHTSA availability, live uploads, and Vercel deployment behavior.
- **MISSING:** A live OBD-II connection or vehicle-health assessment. The OBD-II area stores user-entered records; source explicitly says the empty state is not a vehicle-health assessment.
- **MISSING:** Community/friends functionality. The navigation is disabled and Profile says it is coming next.
- **MISSING:** A generated QR code. The Profile control labelled “My QR Code” opens a share-link flow and copies a URL.
- **MISSING from current UI call paths:** Delete controls for individual modifications and diagnostic records, and controls for deleting/reordering build phases, despite corresponding server actions/components existing in the source.
- **UNVERIFIED:** How migrations are applied and whether deployment is automated.

### Portfolio value

This is a valuable portfolio project because it connects real authentication, relational data, protected mutations, RLS, uploads, external APIs, validation, derived metrics, and responsive UI. To present it professionally, the developer should be able to explain the trust boundaries and ownership rules, demonstrate workflows using real account data, state which features are manual versus connected to vehicle hardware, and be transparent about testing/deployment evidence.

---

## 2. Actual technology stack

| Technology | What it does / why this app uses it | Verified configuration and actual use | What to learn before rebuilding |
|---|---|---|---|
| Next.js App Router | Routes, server rendering, request-time data, Server Actions, and production bundling. | `next` **16.4.6** in [`package.json`](../package.json); routes under [`src/app`](../src/app); [`src/proxy.ts`](../src/proxy.ts) is the current Proxy convention. Pages use `connection()` inside Suspense boundaries; configuration enables Cache Components and partial prefetching in [`next.config.ts`](../next.config.ts). | File-system routes, layouts, Server/Client Components, loading boundaries, Server Actions, caching, and the version-specific Proxy convention. |
| React | Interactive component UI and local state. | `react` / `react-dom` **19.3.0**. Client components use `useState`, `useEffect`, `useTransition`, `useActionState`, and `useRouter`. | Components, props, state, events, effects, controlled inputs, and how React integrates with server-rendered pages. |
| TypeScript | Static checking for rows, form inputs, action results, and external payloads. | TypeScript `^5`; strict mode and `@/*` alias in [`tsconfig.json`](../tsconfig.json). Shared interfaces/unions live in [`src/types`](../src/types). | Narrowing `unknown`, unions, generics, database/domain/view-model distinctions, and avoiding unsafe casts. |
| Tailwind CSS + custom CSS | Utility styling plus the project's application-specific design system. | Tailwind **4.3.3**, imported via `@import "tailwindcss"` and configured through `@theme inline` in [`globals.css`](../src/app/globals.css); Turbopack CSS loader in [`next.config.ts`](../next.config.ts). No Tailwind JS config or PostCSS config appeared in the root inventory. | CSS cascade/layout first, utility composition second, responsive design, tokens, focus styles, and managing a single global stylesheet. |
| Geist fonts | Sans and monospace typography. | `next/font/google` loads Geist and Geist Mono in [`src/app/layout.tsx`](../src/app/layout.tsx), then exposes CSS variables to the theme. | Font fallbacks, loading behavior, and typography hierarchy. |
| Supabase Auth + `@supabase/ssr` | Email OTP/password authentication and cookie-aware session clients. | `@supabase/ssr` **0.12.7**; server client in [`server.ts`](../src/lib/supabase/server.ts), browser helper in [`client.ts`](../src/lib/supabase/client.ts), and session refresh/gating in [`proxy.ts`](../src/proxy.ts). Current login screen uses email OTP. | Auth sessions, cookies, PKCE/OTP flows, server-side `getUser()`, and why a browser-supplied user ID is not authorization. |
| Supabase JS | Typed database, Auth, Storage, and RPC client. | `@supabase/supabase-js` **2.119.2**. Server-side actions use the cookie client; the privileged client is in [`admin.ts`](../src/lib/supabase/admin.ts) and is used by account deletion. The browser-client helper exists, but no source import of it was found. | Query builders, typed rows, returned errors, signed URLs, RPCs, and session-vs-admin clients. |
| PostgreSQL / Supabase SQL | Persistent relational data, constraints, indexes, functions, and RLS. | Fourteen ordered migrations in [`supabase/migrations`](../supabase/migrations). There is no `supabase/config.toml` in the inspected repository. | Tables, foreign keys, unique/check constraints, indexes, transactions, RLS, and migration sequencing. |
| Supabase Storage | Private vehicle-photo and modification-screenshot objects. | `vehicle-photos` bucket, private with 4 MiB limit and MIME allowlist in [`20261124130000_add_vehicle_photo_storage.sql`](../supabase/migrations/20261124130000_add_vehicle_photo_storage.sql). Object operations are in [`src/lib/vehicle-media.ts`](../src/lib/vehicle-media.ts) and server actions. | Object keys, authorization policies, signed URL expiry, MIME/content validation, cleanup, and compensating actions. |
| Server Actions | Server-only form/mutation endpoints called by React forms or client event handlers. | Files in [`src/actions`](../src/actions) begin with `"use server"`; examples include vehicle, mod, timeline, diagnostic, auth, media, share, and account operations. | Server trust boundaries, parsing `FormData`, action-state patterns, validation, auth/ownership checks, and cache revalidation. |
| NHTSA vPIC API | VIN decode and Make/Model suggestions. | [`src/lib/nhtsa.ts`](../src/lib/nhtsa.ts) calls `https://vpic.nhtsa.dot.gov/api/vehicles`; no API key is coded. Suggestions use Next `"use cache"` and `cacheLife("days")`; VIN decode uses no-store and a 10-second timeout. | HTTP status/error handling, runtime payload validation, timeouts, caching, and graceful manual-entry fallback. |
| ZXing | Browser camera barcode decoding for VIN intake. | `@zxing/browser` **0.2.1** and `@zxing/library` **0.23.0**; dynamically imported in [`src/lib/vin-barcode.ts`](../src/lib/vin-barcode.ts). | Browser camera permission, secure contexts, device streams, teardown, lazy loading, and testing without a physical camera. |
| Tesseract.js | On-device/browser OCR of uploaded product screenshots. | `tesseract.js` **7.0.0** in [`unified-add-screenshot-import.tsx`](../src/components/mods/unified-add-screenshot-import.tsx); extracted text becomes editable drafts via [`screenshot-mod-parser.ts`](../src/lib/screenshot-mod-parser.ts). | OCR uncertainty, client CPU/memory, user review, file validation, and never treating extracted text as authoritative. |
| Node test runner | Small pure-function tests. | `node:test` and `node:assert/strict` in three `src/lib/*.test.ts` files. Only `test:purchase-url` is wired as a package script. | Unit-test boundaries, deterministic input/output, and extending tests to server actions/integration without exposing credentials. |
| ESLint | Static linting. | ESLint **9** with Next core-web-vitals and TypeScript presets in [`eslint.config.mjs`](../eslint.config.mjs); `npm run lint`. | Lint versus type checking, accessible JSX warnings, and fixing root causes rather than suppressing rules. |
| npm | Dependency installation and scripts. | [`package-lock.json`](../package-lock.json), lockfile version 3; no `packageManager` or Node `engines` field found. | `package.json`, lockfiles, scripts, reproducible installs, and pinning the runtime. |
| Git / GitHub | Version history and remote collaboration. | At audit start the local branch was `master`, tracking `origin/master`, and the local working tree was clean. No GitHub Actions workflow was present in the local `.github` inventory. | Working tree vs commit vs branch vs remote-tracking ref; fetch/pull/push; one-writer handoffs. Actual GitHub state is unverified. |
| Vercel | Plausible Next.js deployment target, not verified as the live host. | README is the unmodified create-next-app deployment template; auth redirect code reads `VERCEL_URL` / `VERCEL_PROJECT_PRODUCTION_URL`. No `vercel.json` or deployment workflow was found. | Build/runtime env vars, preview vs production, domain allowlists, deployment logs, and rollback. Actual Vercel project/deployment is **UNVERIFIED**. |

### Environment variable names seen in source

Names only; values were not read or reproduced:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `APP_URL`
- `VERCEL_PROJECT_PRODUCTION_URL`
- `VERCEL_URL`
- `NODE_ENV`

The service-role key is read only in a module marked `server-only`. The public anon key is used by the SSR clients and relies on RLS for data protection. No `.env.example` was found. Do not put secret values in documentation or client code.

---

## 3. Repository map

```text
.
├── src/
│   ├── app/                 App Router pages, route handlers, global CSS
│   ├── actions/             Server Actions: validation, auth, mutations, queries
│   ├── components/          Route-level and reusable UI
│   ├── lib/                 Supabase clients, external services, pure logic
│   ├── types/               Shared database/domain/view-model/action types
│   └── proxy.ts             Session-aware request routing
├── public/
│   └── mod-visuals/         Four static modification category fallback images
├── supabase/
│   └── migrations/          SQL schema, RLS, Storage policies, RPC functions
├── .github/
│   └── copilot-instructions.md
├── package.json / lockfile
├── next.config.ts / tsconfig.json / eslint.config.mjs
└── docs/
    └── CAR_MOD_TRACKER_TECHNICAL_HANDOFF.md  This handoff
```

| Area | Responsibility and key files | Belongs here | Does not belong here / communication |
|---|---|---|---|
| [`src/app`](../src/app) | Routes and page composition: `layout.tsx`, `login/page.tsx`, `garage/page.tsx`, `garage/[vehicleId]/page.tsx`, `profile/page.tsx`, `shared/[token]/page.tsx`, auth route handlers, and `globals.css`. | Route-level server composition, loading/error presentation, metadata, global styling. | Reusable form business logic and database authorization. Pages call actions and pass typed data into components. |
| [`src/actions`](../src/actions) | `auth.ts`, `vehicles.ts`, `mods.ts`, `diagnostics.ts`, `build-timeline.ts`, `vehicle-media.ts`, `vehicle-suggestions.ts`, `sharing.ts`, `account.ts`. | Server-only parsing, validation, `getUser()`, ownership queries, DB/storage/API operations, structured results, `revalidatePath`. | Client state or large UI markup. Client components invoke actions; pages may call them to load request-specific data. |
| [`src/components`](../src/components) | Feature folders: `auth`, `garage`, `mods`, `diagnostics`, `timeline`, `profile`, `ui`, `layout`. | Focused view components, client interaction state, event handlers, accessible forms/dialogs. | Direct database queries or privileged secrets. Components receive props and call server actions. |
| [`src/lib`](../src/lib) | `supabase/*`, `nhtsa.ts`, `vehicle-media.ts`, `image-compression.ts`, `vin-barcode.ts`, calculations, category mapping, URL normalization, OCR parsing. | Reusable integrations and pure transformations. | Route composition or large UI. Actions/components import these helpers. |
| [`src/types`](../src/types) | `database.ts`, `actions.ts`, `diagnostics.ts`, `build-timeline.ts`, `vehicle-media.ts`, `nhtsa.ts`, `sharing.ts`, `unified-add.ts`, `auth.ts`, `garage.ts`. | Shared interfaces and literal unions. | Runtime validation: types disappear at runtime, so actions still validate untrusted input. |
| [`public`](../public) | Four `mod-visuals/fallback-*.webp` category images and default Next starter SVGs. | Static assets that are safe to serve publicly. | User-uploaded vehicle photos; those are private Storage objects. |
| [`supabase/migrations`](../supabase/migrations) | Fourteen SQL migrations, including tables, constraints, RLS, Storage, RPCs. | Schema evolution and database-side integrity/security. | Application UI or environment secrets. How these files are applied is **UNVERIFIED**. |
| [`src/lib/*.test.ts`](../src/lib/purchase-url.test.ts) | Three small Node tests for purchase URLs, VIN barcode normalization, and password recovery URL-state parsing. | Deterministic unit tests. | Browser E2E tests; none/configuration not found. |
| [`.github`](../.github) | Copilot instructions and two images. | Repository guidance and assets. | No Actions workflow was found locally. |
| Root configuration | `package.json`, lockfile, `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `.gitignore`, `README.md`. | Build, dependency, compiler, lint, and ignore settings. | Product documentation is thin: the README is still the create-next-app template. |

### Top 15 files to read first

1. [`.github/copilot-instructions.md`](../.github/copilot-instructions.md) — project-specific architecture and product constraints.
2. [`package.json`](../package.json) — dependencies and available scripts.
3. [`src/app/layout.tsx`](../src/app/layout.tsx) — app shell, fonts, metadata, global CSS.
4. [`src/proxy.ts`](../src/proxy.ts) — actual route matcher and session redirects.
5. [`src/components/auth/login-form.tsx`](../src/components/auth/login-form.tsx) — the visible sign-in/sign-up flow.
6. [`src/actions/auth.ts`](../src/actions/auth.ts) — OTP, password-reset, and sign-out server operations.
7. [`src/lib/supabase/server.ts`](../src/lib/supabase/server.ts) — cookie-bound server client.
8. [`supabase/migrations/20261122000000_create_vehicles.sql`](../supabase/migrations/20261122000000_create_vehicles.sql) — first table and owner policies.
9. [`src/types/database.ts`](../src/types/database.ts) — app’s manually maintained DB-facing types.
10. [`src/actions/vehicles.ts`](../src/actions/vehicles.ts) — VIN validation, vehicle CRUD, and owner checks.
11. [`src/app/garage/page.tsx`](../src/app/garage/page.tsx) — request-time Garage data loading.
12. [`src/components/garage/garage-dashboard.tsx`](../src/components/garage/garage-dashboard.tsx) — Garage state and child composition.
13. [`src/app/garage/[vehicleId]/page.tsx`](../src/app/garage/%5BvehicleId%5D/page.tsx) — Build route’s parallel data loading.
14. [`src/components/garage/vehicle-build-workspace.tsx`](../src/components/garage/vehicle-build-workspace.tsx) — major Build UI/state owner.
15. [`src/actions/mods.ts`](../src/actions/mods.ts) — modification validation, CRUD, batch flow, and summaries.

After those, read [`src/actions/diagnostics.ts`](../src/actions/diagnostics.ts), [`src/actions/build-timeline.ts`](../src/actions/build-timeline.ts), [`src/actions/vehicle-media.ts`](../src/actions/vehicle-media.ts), the corresponding migrations, then the calculators and global CSS.

---

## 4. Route map and file-system routing

In the App Router, a `page.tsx` inside `src/app/<segments>/` creates the matching URL. Bracketed folders are dynamic parameters. `route.ts` files implement HTTP handlers rather than page UI. A shared `layout.tsx` wraps routes.

| URL | Page / handler | Access as implemented | Main UI and data | Redirects/actions |
|---|---|---|---|---|
| `/` | [`src/app/page.tsx`](../src/app/page.tsx) | Root Proxy matcher | Page returns `null`. | [`src/proxy.ts`](../src/proxy.ts) redirects an authenticated user to `/garage`, otherwise `/login`. |
| `/login` | [`src/app/login/page.tsx`](../src/app/login/page.tsx) | Public; not in Proxy matcher | Login hero + `LoginForm` + `QuickAccessForm`. | Email OTP sign-in/sign-up; link to password reset flow. |
| `/forgot-password` | [`src/app/forgot-password/page.tsx`](../src/app/forgot-password/page.tsx) | Public | Email field and `ForgotPasswordForm`. | Requests Supabase reset email; server action builds trusted redirect URL. |
| `/reset-password` | [`src/app/reset-password/page.tsx`](../src/app/reset-password/page.tsx) | Public route, but password mutation requires verified recovery session | `ResetPasswordForm` checks URL/session then updates password. | `/auth/callback` exchanges code; success returns user to `/login`. |
| `/auth/reset-password` | [`src/app/auth/reset-password/page.tsx`](../src/app/auth/reset-password/page.tsx) | Same implementation as `/reset-password` | Re-exports the reset-password page. | Canonical recovery redirect target in auth code. |
| `/auth/callback` | [`src/app/auth/callback/route.ts`](../src/app/auth/callback/route.ts) | Public callback | Exchanges a PKCE code for a session, distinguishes quick access from recovery. | Quick access → `/garage`; valid recovery sets an HttpOnly short-lived cookie and redirects to `/auth/reset-password`; invalid link → reset page with error. |
| `/auth/confirm` | [`src/app/auth/confirm/route.ts`](../src/app/auth/confirm/route.ts) | Public callback | Verifies Supabase `token_hash` for email, magiclink, or signup types. | Success → `/garage`; invalid → `/login?error=invalid-link`. |
| `/garage` | [`src/app/garage/page.tsx`](../src/app/garage/page.tsx) | Protected by Proxy matcher; data action also requires a user | Loads vehicles and mod summaries in parallel; renders `GarageDashboard`. | `?addVehicle=1` opens the existing Add Vehicle dialog. Add, edit, remove, select vehicle, Open Build, Specs, and nav. |
| `/garage/[vehicleId]` | [`src/app/garage/[vehicleId]/page.tsx`](../src/app/garage/%5BvehicleId%5D/page.tsx) | Protected by `/garage/:path*` matcher; each action also checks owner | Loads vehicle, mods, diagnostics, phases, other vehicles, summaries in parallel. | Vehicle switcher pushes another vehicle URL; Add Mod, status changes, dialogs and actions refresh route data. |
| `/profile` | [`src/app/profile/page.tsx`](../src/app/profile/page.tsx) | Protected by Proxy matcher; server actions check user | Identity from auth metadata/email, vehicles, cost totals, share sheet, account controls. | Sign out, share selected build, account deletion. Community is placeholder. |
| `/shared/[token]` | [`src/app/shared/[token]/page.tsx`](../src/app/shared/%5Btoken%5D/page.tsx) | Public, deliberately outside Proxy matcher | Validates token and displays a read-only vehicle/build summary. It uses an illustrative placeholder, not the private photo. | Invalid/disabled token calls `notFound()`. No management controls or private costs/VIN/diagnostics. |

**Important distinction:** Proxy is a convenience/request routing gate, not the complete security boundary. Server actions independently call `auth.getUser()`, verify ownership, filter queries by `user_id`, and rely on RLS.

---

## 5. UI and component architecture

`src/app` pages are predominantly Server Components. They fetch request-specific data and pass serializable props into client components marked `"use client"`. Client components own local interaction state; mutations travel back to Server Actions.

### Authentication

```text
login/page.tsx [server]
└── LoginForm [client: sign-in/sign-up mode, invalid-link query]
    └── QuickAccessForm [client: useActionState]
        └── quickAccess [server action: send OTP / verify OTP]
```

The visible login uses email OTP. [`login-credentials-form.tsx`](../src/components/auth/login-credentials-form.tsx) and `authenticate()` contain password sign-in/sign-up code but no active import/call path was found in the visible UI. Password reset is a separate working source path. `SignOutControl` calls `signOut()`.

### Garage

```text
garage/page.tsx [server, Suspense, connection()]
└── GarageDashboard [client: selected vehicle, add dialog, notice]
    ├── GarageHomeHeader ── GarageSpecsControl ── VehicleSpecsSheet
    ├── GarageFleetSummary [derived fleet percentage/costs]
    ├── GarageVehicleCarousel
    │   └── VehicleCarouselSlide ── VehicleCard
    │       ├── VehicleVisual
    │       ├── EditVehicleModal ── VehiclePhotoManager
    │       └── deleteVehicle form action
    ├── GarageTelemetryHud [loads diagnostic record count]
    ├── GarageBottomNavigation
    └── AddVehicleModal
        ├── AddVehicleMethodSelection
        └── AddVehicleForm ── VehicleFields
            ├── VinBarcodeScanner (VIN mode)
            ├── VehicleDetailFields / suggestion comboboxes (manual mode)
            └── createVehicle, then optional uploadVehiclePhoto
```

`GarageDashboard` starts with the first vehicle in its local selection state. Carousel clicks change the active vehicle without navigating; “Open Build” navigates to `/garage/<id>`. The Garage route itself supplies real user vehicles—no hardcoded demo fleet was found.

### Vehicle Build

```text
garage/[vehicleId]/page.tsx [server: parallel data loads]
└── VehicleBuildWorkspace [client: active section, filters, Add Mod open]
    ├── BuildHeader ── VehicleSwitcherSheet
    ├── VehicleMediaStage ── VehicleVisual + VehicleProfilePanel
    │   ├── VehicleSpecsSheet / EditVehicleModal
    │   └── VehicleObdChip
    ├── BuildSummary [getBuildTelemetry]
    ├── BuildSectionNavigation
    ├── ModList [status + category filters] ── ModCard ── EditModSheet
    ├── VehicleDiagnosticTracker ── DiagnosticTrackerHeader / DiagnosticRow
    │   └── CreateDiagnosticForm / DiagnosticEditForm / SheetDialog
    ├── BuildTimeline ── CreateBuildPhaseForm / BuildPhaseCard
    │   ├── EditBuildPhaseForm
    │   ├── PhaseModificationItem
    │   └── AssignModificationControl / AvailableModificationList
    └── AddModDialog
        ├── UnifiedAddStart ── UnifiedAddScreenshotImport (Tesseract)
        ├── UnifiedAddEntry [editable draft/status/category]
        └── UnifiedAddReview ── createModsBatch
```

The visible section tabs are **Mod Inventory**, **OBD-II**, and **Build Timeline**. They share the workspace but only one tab panel is visible. `+ Add Mod` is a separate floating action. The component state includes active section, status filter, dialog visibility, diagnostics filter, and timeline/dialog states. Route refreshes show server-updated data.

### Modifications and screenshots

- `ModList` filters by a selected status and an optional category group. The status buttons show counts from the full mod list.
- `ModCard` shows mapped local part illustration, brand/category/cost/date/notes/status, and a safe purchase link. Clicking opens `EditModSheet`.
- The current Add Mod flow is a three-step batch experience. It constructs drafts in client state, permits multiple items, and has an explicit review step before save.
- Optional screenshots are OCR’d in the browser; OCR output is heuristic. The user can correct the draft before persistence. Screenshot objects are uploaded only during submit; then the batch action validates and inserts rows.
- `AddModForm`/`createMod` remain in source but were not found in the active component tree.

### Diagnostics / OBD-II

- The parent passes persisted diagnostic rows and load errors to the client tracker.
- Filters are all, critical, minor, and fixed. Critical/minor counts exclude resolved rows; “fixed” means `status === "resolved"`.
- Create and edit forms call diagnostic actions and then `router.refresh()`.
- A diagnostic delete server action exists, but no UI caller was found.
- No Bluetooth, ELM327, OBD adapter, sensor stream, or live vehicle reading path was found. The screen tracks manually entered records only.

### Build Timeline

- Phase list and mod list are props; `BuildTimeline` computes metrics in a pure helper.
- Users can create/edit phases and assign/unassign existing modifications. Status selectors on assigned mods call `updateModStatus`.
- The source also contains `BuildPhaseManagement` (delete/reorder) and `BuildPhaseControls` (stored phase status), but no active imports of either component were found. The current visible timeline therefore does not expose all corresponding actions.
- “Recent Build History” is derived from the latest five Installed mods that have an install date, not an event log table.

### Profile, media, sharing, navigation

- Profile identity comes from Supabase auth user metadata or the email prefix, not a profile table.
- Cost visibility is client-local state. “Community” is informational placeholder text.
- Share sheet selects a vehicle, calls `enableVehicleShare`, and copies a `/shared/<token>` URL. No QR rendering implementation was found.
- Public share route uses a database RPC whose output is constrained to vehicle identity and modification name/category/status/count/progress.
- Vehicle photos use `VehicleVisual`: signed private image when available, otherwise a labelled placeholder. Mod category illustrations are static files under `public/mod-visuals`; they are not user vehicle photos.
- Dialogs use a mixture of custom components and CSS. Some share sheets/add dialogs do not implement Escape or backdrop dismissal; generic `SheetDialog` and Specs do. Focus trapping is not consistent.

---

## 6. Data model

### Conceptual relationship map

```text
auth.users
  └── 1 : many vehicles (user_id, ON DELETE CASCADE)
        ├── 1 : many mods (vehicle_id + user_id)
        │     └── 0..1 build_phase (nullable phase_id; composite ownership FK)
        ├── 1 : many vehicle_diagnostics
        ├── 1 : many build_phases
        ├── 0..1 build_share (unique vehicle_id; unique share_token)
        └── 0..many private Storage objects under user_id/vehicle_id/...
```

### Entities and important fields

| Entity | Purpose / verified fields | Relationships and constraints |
|---|---|---|
| Auth user | Supabase Auth owns identity. No `profiles` table was found. | `vehicles`, `mods`, diagnostics, phases, and shares reference `auth.users(id)` with cascades. Profile label derives from `user_metadata.full_name`, `user_metadata.name`, or email prefix. |
| `vehicles` | `id`, `user_id`, nullable `vin`, `year`, `make`, `model`, `trim`, `nickname`, nullable `photo_path`, timestamps. | VIN format excludes I/O/Q and is 17 chars when present; year constrained in DB; unique `(user_id, vin)`; multiple null VINs are possible. Owner RLS. |
| `mods` | `id`, `vehicle_id`, `user_id`, `part_name`, nullable `brand`, `category`, `status`, `phase_id`, `cost`, nullable `install_date`, `notes`, `purchase_url`, `photo_path`, timestamps. | Vehicle/user cascade; category/status/cost/name constraints; optional phase FK includes `(phase_id, vehicle_id, user_id)` to prevent cross-vehicle/owner assignment. RLS checks owner and vehicle owner. |
| `vehicle_diagnostics` | `id`, vehicle/user, normalized `code`, nullable `description`, `status`, `severity`, nullable `notes`, timestamps, nullable `resolved_at`. | Status `active | pending | resolved`; severity `critical | minor`; resolution timestamp must agree with resolved status. RLS owner policies. |
| `build_phases` | `id`, vehicle/user, `name`, nullable description, `position`, status, target date, timestamps, completed date. | `planned | in_progress | completed`; unique `(vehicle_id, position)`; date and text checks; owner RLS. |
| `build_shares` | `id`, `vehicle_id`, `user_id`, UUID `share_token`, `is_enabled`, timestamps. | At most one row per vehicle, unique token. Public RPC only returns selected safe fields when enabled. |
| Storage object | Private `vehicle-photos` bucket holds personal vehicle photos and modification screenshots. | Key layout is `user_id/vehicle_id/object-name`; bucket policy checks both folder owner and vehicle ownership. DB stores object path, not binary photo contents. |

### Type categories

- **Database-facing types:** `Vehicle`, `Mod`, `VehicleInsert`, `VehicleUpdate`, and `Database` in [`src/types/database.ts`](../src/types/database.ts); diagnostics and phase row shapes live in their own type files.
- **Domain types:** literal unions for modification status/category, diagnostic status/severity, and phase status.
- **Action types:** `ActionResult<T>` is a discriminated `{ success: true; data: T } | { success: false; error: string }` union.
- **View models:** `VehicleWithMedia` adds a signed `photoUrl`; `GarageModSummary` aggregates counts/costs; `SharedBuild` is an RPC response shape.
- **Draft/UI types:** `UnifiedModDraft` includes editable strings, local `File`, screenshot preview, and optional persisted screenshot path.
- **Derived values:** costs, counts, progress, severity summaries, and phase metrics are calculated from rows; they are not separate persisted totals.

**Type safety note:** `Database` is handwritten in this repository rather than generated from the live schema. Some table definitions append `Record<string, unknown>`, so the type file should be compared with migrations whenever schema changes.

---

## 7. Authentication and authorization

### First principles

- **Authentication = who are you?** Supabase Auth proves a user/session.
- **Authorization = are you allowed to do this?** Application checks and RLS constrain which vehicle/build records that user can access.

### Actual source flow

1. The visible `/login` page switches between sign-in and sign-up modes.
2. `QuickAccessForm` submits email and intent to `quickAccess`.
3. Send step calls `signInWithOtp({ email, shouldCreateUser })`; verify step validates a six-digit code and calls `verifyOtp`.
4. Supabase cookies are read/written through `@supabase/ssr`. The current session is confirmed with `auth.getUser()`, not trusted solely from client input.
5. `src/proxy.ts` refreshes auth cookies and protects `/`, `/garage/:path*`, and `/profile`. `/` redirects based on session.
6. Server actions independently check the session and filter by the authenticated `user.id`.
7. Database RLS policies compare `auth.uid()` to owner columns and, for child rows, verify the related vehicle is owned by that same user.
8. Sign-out calls `supabase.auth.signOut()` and redirects to `/login`.

### Other auth paths

- Password sign-in/sign-up exists in `authenticate()` and `LoginCredentialsForm`, but the active login page uses OTP and no caller for that form was found.
- Forgot/reset password uses Supabase email reset, a constrained host redirect, `/auth/callback`, an HttpOnly `password-recovery-session` cookie, session verification, password update, then local sign-out.
- `/auth/confirm` verifies token-hash flows.
- Account deletion first verifies the current session, uses a server-only service-role client to remove the account’s Storage objects, deletes the Auth user (cascading relational rows), then signs out locally.

### RLS and ownership evidence

Migrations enable RLS and define authenticated owner policies for vehicles, mods, diagnostics, phases, shares, and Storage objects. Actions also use explicit `.eq("user_id", user.id)` and/or a vehicle ownership lookup. This is defense in depth, not a reason to remove either layer.

**UNVERIFIED:** No live Supabase project was queried. The repository proves SQL intent, not that every migration is applied or that deployed RLS matches it.

---

## 8. Server Actions and backend operations

All files below are server-action modules. The common pattern is: parse untrusted `FormData`/arguments → authenticate → validate owner/parent relationship → database/storage/API operation → structured result → revalidate or refresh UI.

| Group | UI caller → action | Core operation / response |
|---|---|---|
| Authentication | `LoginForm` / `QuickAccessForm` → `quickAccess`; reset forms → `requestPasswordReset`, `checkPasswordRecoverySession`, `resetPassword`; sign-out control → `signOut`. | OTP/password/session handling, email validation, rate-limit messaging, recovery cookie checks, redirects. |
| Account | `DeleteAccountZone` → `deleteAccount`. | Requires literal `DELETE`, verifies user, removes Storage objects with admin client, deletes Auth user, attempts local sign-out. Partial cleanup failure is surfaced. |
| Vehicles | Add/edit/delete forms → `createVehicle`, `updateVehicle`, `deleteVehicle`; route pages → `getUserVehicles`, `getUserVehicle`; VIN button → `lookupVinAction`. | Validates VIN/year/lengths/entry mode; checks session and user filter; handles duplicate VIN/DB migration errors; calls NHTSA helper for decode. Revalidates Garage/Build paths. |
| Vehicle suggestions | Manual combobox hook → `getManualVehicleSuggestions`. | Validates make/model query, verifies user, then returns cached NHTSA suggestions; failure allows manual entry. |
| Mods | Add batch → `uploadModScreenshot`, then `createModsBatch`; edit → `updateMod`; timeline status selector → `updateModStatus`; loaders → `getVehicleMods`, `getGarageModSummaries`. | Validates fields, cost/date/URL/category/status; verifies vehicle/mod ownership; uploads allowed screenshots; inserts batch; returns per-index errors; revalidates Garage/Build. `createMod`, `deleteMod`, and `updateModPurchaseUrl` also exist, but no active UI call path was found for them. |
| Diagnostics | Tracker → `getVehicleDiagnostics`, `getVehicleDiagnosticCount`, `createVehicleDiagnostic`, `updateVehicleDiagnostic`, `resolveVehicleDiagnostic`, `deleteVehicleDiagnostic`. | Normalizes code, validates status/severity/description/notes, verifies ownership, sets `resolved_at` consistently, returns structured errors. Delete action has no UI caller found. |
| Timeline/phases | Timeline → `getVehicleBuildPhases`, `createBuildPhase`, `updateBuildPhase`, `updateBuildPhaseStatus`, `reorderBuildPhases`, `deleteBuildPhase`, `assignModificationToPhase`, `unassignModificationFromPhase`. | Validates UUIDs, text/date/status, verifies vehicle and phase ownership, uses SQL RPC for reorder, updates phase/mod rows, revalidates Build. Some action paths are only referenced from an unmounted management component. |
| Media | Add/edit vehicle forms → `uploadVehiclePhoto`, `removeVehiclePhoto`; loaders → signed photo URL helper. | Checks session/ownership, file type/size/signature, private object upload, compare-and-set path update, cleanup/rollback on failures, revalidates both routes. |
| Sharing/profile | Profile → `getProfileIdentity`, `enableVehicleShare`; shared route → `getSharedBuild`. | Derives display label from auth metadata/email; enables token share for owned vehicle; reads the restricted RPC payload. |

**Error handling:** Most actions return structured success/error values and log failures. Some action helpers collapse provider/database errors into user-readable fallback messages; no action result should be treated as proof the external service is configured.

---

## 9. End-to-end feature traces

These are source traces, not authenticated runtime tests. Each points to the main implementation; runtime behavior remains **UNVERIFIED**.

1. **User signs in:** `/login` → `LoginForm` → `QuickAccessForm` state → `quickAccess` validates email → Supabase OTP send/verify → SSR cookie session → redirect `/garage`; invalid/expired/rate-limited code returns inline message. See [`auth.ts`](../src/actions/auth.ts), [`quick-access-form.tsx`](../src/components/auth/quick-access-form.tsx), [`proxy.ts`](../src/proxy.ts). No end-to-end auth test exists.
2. **User adds vehicle:** Garage button → `AddVehicleModal` mode → `AddVehicleForm` controlled details/photo state → `createVehicle` validates entry mode, VIN/year/text and user → `vehicles` insert under `user_id` → success may upload photo separately → Garage refresh/selects new vehicle. Photo upload failure does not roll back vehicle creation; UI reports that photo can be added later. See [`add-vehicle-form.tsx`](../src/components/garage/add-vehicle-form.tsx), [`vehicles.ts`](../src/actions/vehicles.ts).
3. **User switches vehicle:** Garage carousel local selection updates hero/telemetry; Open Build link navigates to ID route. Build header opens `VehicleSwitcherSheet`, selecting a row uses `router.push("/garage/<id>")`; target route reauthenticates and loads owner-scoped data.
4. **User opens Build:** `VehicleCard` link → dynamic route → `connection()` plus Suspense → parallel vehicle/mod/diagnostic/phase/fleet queries → if vehicle/mod fail show error; diagnostics/timeline can render their own unavailable state → props passed into `VehicleBuildWorkspace`.
5. **Vehicle photo loaded/uploaded:** server query reads `photo_path` → private Storage `createSignedUrl` for 60 minutes → `VehicleWithMedia.photoUrl` → `VehicleVisual` loads via Next Image (`unoptimized`, eager on Build, lazy in Garage) → fallback placeholder on missing/error. Upload checks MIME, ≤4 MiB, and file signature; writes private object then compare-and-set DB path. Initial add attempts client-side compression; the photo manager replacement flow validates size/type but does not call that compression helper.
6. **User adds modification:** `+ Add Mod` → client draft → entry/review → `createModsBatch` receives untrusted unknown payload → validates each field again on server → auth/vehicle ownership → insert rows → `router.refresh()`. Optional screenshot files are validated/uploaded before DB insert; if insert fails, uploaded screenshot objects are removed best-effort.
7. **User edits modification:** `ModCard` opens `EditModSheet` → `useActionState(updateMod)` → validates fields/status/category/purchase URL/cost/date → authenticates and finds owned modification → updates row → revalidates Build → modal closes and router refreshes. No delete control is exposed in this sheet.
8. **Status changes:** Inventory edit sheet saves status through `updateMod`. In the Timeline, `PhaseModificationItem` optimistically sets status, calls `updateModStatus`, reverts on failure, then refreshes. `Installed`, `Ordered`, `Wishlist` remain the stored values.
9. **Filters:** `ModList` computes status counts and filters status first, then optional category group. Category groups combine legacy stored values (e.g. Engine/Exhaust/Suspension) into four UI groups. Filters are client-only and do not mutate database rows.
10. **Installed Cost:** `getBuildTelemetry` sums `cost` for Installed rows only. Server garage summaries perform the same status grouping; currency display uses `Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })`.
11. **Planned Cost:** sums Ordered + Wishlist; not a separate stored total. A missing summary becomes zero only when no summary exists; a query failure is displayed as unavailable on Garage/Profile.
12. **Build Progress:** installed tracked modification count divided by all tracked mods, rounded to integer percent; zero mods → 0%. It does not measure work hours or phase completion.
13. **OBD record add/edit:** Build tab → diagnostic form → `createVehicleDiagnostic` or `updateVehicleDiagnostic` validates normalized code, severity, optional description/notes and owner → Supabase row → route refresh. The records are manually entered; no vehicle scanner connection is present. A delete action exists but no UI caller was found.
14. **OBD filters/count:** page loads all records. Tracker counts all records, then critical/minor among unresolved, and fixed for resolved; Garage HUD’s head-count query counts all stored records (not only active). The chip summarizes unresolved severity and explicitly avoids claiming vehicle-health state.
15. **Specs & VIN:** Specs control in Garage or Build opens `VehicleSpecsSheet`; vehicle props drive identity/specs; VIN is masked by default, reveal/copy controls are local; Edit Vehicle opens existing edit modal. Specs handles Escape/backdrop and restores focus in source. Runtime stacking is not re-tested in this audit.
16. **Build Timeline:** route loads phases and mods; `BuildTimeline` derives assigned/unassigned lists; create/edit actions persist phases; assignment verifies both vehicle and phase; unassignment clears `phase_id`; metrics count only assigned mods. Recent history is derived from up to five Installed parts with install dates. Phase reorder/delete action code exists but management component is not mounted from current tree.
17. **VIN decode:** Add Vehicle VIN mode → input or ZXing camera scan → exact 17-character VIN normalization (excluding I/O/Q) → `lookupVinAction` verifies session → NHTSA `DecodeVinValues` fetch → runtime shape checks/normalization → user reviews editable year/make/model/trim → save action revalidates independently. API availability is **UNVERIFIED**.
18. **Deployment:** repo contains Next build script, Vercel host environment references, and a generic Vercel README; no Vercel project config/workflow. The actual chain from push to preview/production and the deployed commit are **UNVERIFIED**; check provider dashboard/build logs before claiming deployment.

### Tests for these traces

No action integration tests, Supabase/RLS tests, browser tests, or Playwright config were found. Three unit test files exist for isolated helpers; none were executed as part of this audit.

---

## 10. Important calculations

All values below are derived in TypeScript unless explicitly described as a database/RPC calculation. They are not persisted totals.

| Value | Formula / source | Implementation and edge cases |
|---|---|---|
| Installed cost | `Σ mod.cost where status === "Installed"` | [`getBuildTelemetry`](../src/lib/build-telemetry.ts); server garage grouping also in [`getGarageModSummaries`](../src/actions/mods.ts). |
| Planned cost | `Σ cost where status is Ordered or Wishlist` | Build summary and garage summaries; Ordered and Wishlist can also be inspected separately in garage summaries. |
| Total mod count | Number of all rows for vehicle | Does not depend on category or phase. |
| Installed / Ordered / Wishlist counts | Count rows by exact status string | Garage summary calculated from user-scoped query; Build filters calculate counts from props. |
| Vehicle build progress | `round(installedCount / totalModCount * 100)` | `getBuildTelemetry` and repeated in carousel/garage summary. If total is zero, 0%. |
| Fleet Progress | `round(average(perVehicleProgress))` | [`GarageFleetSummary`](../src/components/garage/garage-fleet-summary.tsx). Each vehicle is weighted equally; a vehicle with no mods contributes 0%, rather than being excluded. |
| Garage stored diagnostic count | Exact head count of all diagnostic rows for selected vehicle | `getVehicleDiagnosticCount`; includes active, pending, and resolved records. |
| Diagnostic summary | total, unresolved, resolved, resolution percentage, highest unresolved severity | [`getDiagnosticSummary`](../src/lib/diagnostic-summary.ts); zero rows → 0% and no highest severity. Critical ranks above minor. |
| Phase progress | `round(installed assigned mods / assigned mods * 100)` | [`getBuildPhaseMetrics`](../src/lib/build-timeline.ts); zero assigned mods → 0%. Unassigned mods are excluded. |
| Timeline overall progress | Same ratio but across mods assigned to any loaded phase | Ignores unassigned mods and deduplicates IDs. Cost totals likewise include assigned mods only. |
| Completed phases | Count `phase.status === "completed"` | Calculated in `getBuildTimelineMetrics`; current `BuildTimelineSummary` does not display this count. |
| Build status label | No Installed mods → Planning; all mods Installed (when nonempty) → Complete; otherwise In Progress | [`getBuildStatus`](../src/lib/build-status.ts). `BuildStatusPill` exists but no active import was found. |
| Recent phase history | Latest five Installed mods with `install_date` | Sorted descending by date in `BuildTimelineHistory`; not an append-only event table. |

Currency is rendered with `Intl.NumberFormat` in USD. The DB stores each mod’s `numeric(12,2)` cost with nonnegative constraint. Progress uses `Math.round`; it is a count ratio, not financial completion.

---

## 11. External services and integrations

| Service | Purpose / code path | Inputs and outputs | Failure / configuration |
|---|---|---|---|
| Supabase Auth | OTP, password/recovery operations, session identity. | Email/code/password → session/user or structured error. | Depends on provider project, email settings, redirect allowlists, env variables, and cookies; all provider settings **UNVERIFIED**. |
| Supabase PostgreSQL | Vehicles, mods, phases, diagnostics, shares. | Typed queries/RPCs from server actions. | RLS and SQL constraints are defined in migrations. Whether applied in production is **UNVERIFIED**. |
| Supabase Storage | Private vehicle/mod screenshot bucket. | Validated image file → object path; signed URL → browser preview. | 4 MiB, JPEG/PNG/WebP/AVIF. URL helper logs failures and returns null so UI fallback can render. Provider bucket/policies live **UNVERIFIED**. |
| NHTSA vPIC | VIN decode, Make list, Make-Year Model suggestions. | VIN or year/make → year/make/model/trim or suggestion strings. | No API key; 10-second abort timeout; make/model cached for a day; VIN decode no-store. Failure shows manual-entry/error messages. Network result not tested. |
| Browser camera / ZXing | Reads VIN barcode formats. | Camera stream → barcode payload; only valid VIN-shaped strings accepted. | Requires secure context and permission; scanner stops media tracks on close/detection. Device/browser compatibility **UNVERIFIED**. |
| Browser OCR / Tesseract.js | Extracts product details from screenshots to create editable mod drafts. | User-selected image → OCR text → heuristically inferred name/brand/price/link/status/category. | OCR can be wrong; UI shows warnings and review step. Browser performance not measured. |
| GitHub | Source hosting implied by repository context and `origin` remote name. | Commits/branches. | No local Actions workflow found; repository settings/remote contents not inspected. |
| Vercel | Likely deployment target, not proven. | Next.js build and host environment variables. | Generic README and Vercel host variable references only; actual project/deployment/automatic deploy status **UNVERIFIED**. |

---

## 12. Current design system (source-level)

### Tokens and visual language

[`globals.css`](../src/app/globals.css) defines:

- Near-black background `#090c0d`; primary/secondary/inset surfaces `#111617`, `#171e1f`, `#0c1112`.
- White/near-white primary text; secondary/muted neutral grays.
- Electric lime accent `#c9f341` and hover accent `#d7fa67`.
- Semantic success green, warning yellow, danger red, and neutral gray tokens.
- Geist Sans and Geist Mono; mono is used for compact telemetry/technical labels.
- Faint 56px technical grid on the body.
- Global 2px visible focus outline with accent color.
- Shared button/field patterns generally start at 44px minimum height.

Status-badge selectors map Installed/Healthy/Resolved to green; Ordered/Pending/Attention to yellow; Active/Critical to red; Wishlist/Neutral to neutral. Status text should remain readable without color alone.

### Feature styling

- **Garage:** Fixed full-viewport showroom layer; blurred/darkened cover image behind a sharp contain image with top/bottom mask and dark gradient; overlaid header, fleet telemetry, carousel, active-vehicle HUD, and safe-area-aware bottom nav. Uses `100svh`/`100dvh`, `overflow-x: hidden`, isolation, and safe-area padding.
- **Vehicle Build:** Image-led vehicle media stage with profile chips; compact progress/investment telemetry; tab-like section navigation; dense modification rows; separate floating Add Mod button.
- **Mod Inventory:** Status/category segmented filters, status-colored badges, local static mod illustrations, price/date/notes hierarchy, edit sheet.
- **Diagnostics:** Severity/status indicators and compact code rows; red/neutral semantics; filters and manual-code forms.
- **Timeline:** Vertical phase rail, status/progress bars, assigned-mod rows, cost breakdown, phase forms and confirmation surfaces.
- **Dialogs/sheets:** Shared dark surfaces, thin borders, rounded corners, scroll limits, mobile bottom-sheet behavior, safe-area padding. Specs, edit sheets, and other dialogs are rendered inline, not through a portal; stacking is CSS-managed.
- **Navigation:** Garage/Profile links and disabled Community placeholder; Build uses a separate three-tab section nav.
- **Responsive rules:** Explicit small-width rules through 359/360/380/430/480 px, tablet/desktop rules at 640/768/960/1024 px, coarse pointer sizing, landscape handling, and reduced-motion handling. This is evidence of responsive intent, not proof of a 320px visual pass.

### Maintainability observations

- One global CSS file is about **10,357 lines**. The timeline and diagnostic selectors have multiple later refinements/overrides (for example repeated timeline definitions around lines 6674, 7258, 8059, 8245 and later additions). It is difficult to know which block is authoritative without cascade tracing.
- Utility classes and feature-specific global CSS coexist. This can be reasonable, but it increases the need for scoped naming and a deliberate component/token strategy.
- CSS layering/stacking contexts (`isolation`, `position`, `z-index`, `transform`, overflow) are important for Garage overlays; modal changes should be tested at mobile dimensions.
- Layout code includes safe-area/dynamic viewport treatment, but live mobile browser-chrome behavior has not been verified in this audit.

---

## 13. Testing and quality

### What is configured

- `npm run lint` → ESLint.
- `npx tsc --noEmit` is a suitable manual strict TypeScript check; there is no dedicated `typecheck` script.
- `npm run build` → Next production build.
- `npm run test:purchase-url` → Node’s test runner on `src/lib/purchase-url.test.ts`.
- Three test files exist: purchase URL, VIN barcode normalization, password recovery link-state parsing.
- No Playwright dependency/config, Vitest/Jest config, integration test directory, GitHub Actions workflow, or migration-test harness was found.
- `.gitignore` excludes `.env*`, `node_modules`, `.next`, build output, and TS build info.

### What each check catches

- **Lint:** JSX/React conventions, some accessibility patterns, and common code-quality mistakes.
- **TypeScript:** static type mismatches and strict type errors; it does not prove runtime input validation, SQL schema parity, or authorization.
- **Build:** Next compilation, route/build integration, and production bundling errors; it does not prove Supabase connectivity or user workflows.
- **Unit tests:** deterministic helper behavior for the tested inputs only.
- **Playwright/manual workflows:** needed for auth, responsive layout, dialogs, vehicle switching, storage, and state updates. No automated browser setup was found.
- **Accessibility:** semantic attributes and focus handling exist in places, but no automated accessibility suite/report was found.

**Audit execution:** No lint, type check, build, unit test, Playwright, or manual runtime test was run. No claim that tests pass is made.

---

## 14. Git, GitHub, laptop, Codespaces, and deployment workflow

### What was observed vs what is recommended

- **VERIFIED locally:** At audit start the worktree was clean; branch was `master`, tracking `origin/master`, with no divergence shown by local Git status. A remote named `origin` exists.
- **UNVERIFIED:** Whether `origin` currently matches GitHub, whether Codespaces is configured, whether GitHub branch protection/Actions exist remotely, and whether Vercel auto-deploys on push.
- **RECOMMENDATION:** Treat laptop and Codespaces as two working copies. Only one should be the active writer at a time.

### Terms

- **Working directory:** uncommitted file edits in the current copy.
- **Commit:** a saved snapshot in local Git history.
- **Local `master`:** branch pointer in this working copy.
- **`origin/master`:** local remote-tracking pointer updated by `git fetch`; not itself a live remote query.
- **GitHub:** remote hosting/review/history service.
- **Codespace:** separate cloud working copy; it does not magically share uncommitted laptop files.
- **Deployment:** provider-built output from a commit/branch; it is not the same thing as a local build.
- **Production:** the currently served release and configured production services. Its state is **UNVERIFIED** here.

### Safe one-developer device handoff

```text
Laptop: inspect status → finish work → test → commit → push
                                      ↓
Codespace/iPad: fetch/pull --ff-only → work → test → commit → push
                                      ↓
Laptop: fetch/pull --ff-only → continue
```

Before switching devices: finish or commit the current work, confirm a clean status, push, then pull on the next device before editing. Do not edit the same branch/files on both devices simultaneously. If work is intentionally unfinished, commit a clearly named checkpoint rather than relying on unstored local edits.

**Recommended command sequence (not executed as part of this audit):**

```text
git status
git add <intended-files>
git commit -m "Describe the change"
git push

# On the next device:
git status
git fetch origin
git pull --ff-only
```

If GitHub/Vercel integration is configured, a push/merge may trigger preview or production builds. Verify that chain in provider settings and deployment logs; repository evidence alone does not establish it.

---

## 15. Professional assessment

Ratings describe source evidence, not a live service certification.

| Area | Rating | Evidence and qualification |
|---|---|---|
| Product definition | FUNCTIONAL | Vehicle-centric journeys and labels in Garage/Build/Profile; implementation still has explicit future areas. |
| Frontend | FUNCTIONAL | App Router pages and feature components exist; no live workflow reviewed. |
| Responsive design | PROTOTYPE | Numerous narrow/mobile breakpoints and safe-area rules in `globals.css`; actual-device results not measured here. |
| Accessibility | PROTOTYPE | Labels, status messaging, focus-visible styles, tab semantics, dialog attributes and some Escape/focus restore exist; focus trap and dismissal behavior vary, nested interactive roles occur. |
| Component design | FUNCTIONAL | Feature folders and reusable components are established; some unreferenced components/actions remain. |
| TypeScript | FUNCTIONAL | `strict: true`, typed unions/results, external payload guards; DB types are handwritten and partially open-ended. |
| Data modeling | FUNCTIONAL | Relational FKs, checks, indexes, statuses, and composite ownership constraints across 14 migrations. |
| Authentication | FUNCTIONAL | Supabase SSR session clients, OTP flow, recovery handlers, sign-out; live provider flow untested. |
| Authorization | FUNCTIONAL | Explicit server identity/owner checks and RLS definitions. |
| RLS/security | FUNCTIONAL (source evidence only) | Owner-scoped policies and private Storage policies are defined; live application and independent penetration/security testing are UNVERIFIED. |
| Server validation | FUNCTIONAL | Actions validate IDs, strings, enums, dates, URLs, image content, and VINs rather than trusting browser checks. |
| Error handling | FUNCTIONAL | Structured results, user messages, logging, several cleanup/rollback paths. |
| Uploads/storage | FUNCTIONAL | Private bucket, size/MIME/signature checks, signed URLs, ownership checks; live provider setup unverified. |
| External APIs | FUNCTIONAL (source evidence only) | NHTSA calls, shape validation, cache, timeouts and fallback copy exist; network operation untested. |
| Testing | PROTOTYPE | Three small Node tests; only one test script; no action/database/browser suites. |
| Git workflow | UNVERIFIED | Local branch tracks `origin/master`; cross-device process cannot be established from repo. |
| Deployment | UNVERIFIED | Vercel-related host variables and generic README only; no provider config/log inspected. |
| Performance | UNVERIFIED | Some caching/lazy loading exists; no profiling, bundle, Core Web Vitals, or image performance measurements. |
| Maintainability | PROTOTYPE | Clear feature separation, but large global CSS and orphaned paths increase change cost. |
| Documentation | MISSING before this handoff | README is create-next-app boilerplate; this document provides the requested source-based handoff. |
| Demo readiness | UNVERIFIED | No seeded demo account/data or public live demo verified. Shared route is implemented. |
| Architecture understanding | UNVERIFIED | Cannot be inferred from code ownership or AI usage; the explain-it-back exercises below provide evidence. |

No area is labelled **INTERVIEW-READY** solely because source exists. That label should be earned by independently explaining, testing, and demonstrating the feature paths.

---

## 16. Verified technical debt and learning opportunities

| Priority | Concern | Evidence / impact |
|---|---|---|
| MEDIUM | Global stylesheet is very large and contains repeated feature overrides. | `globals.css` is ~10,357 lines; timeline/diagnostic selector groups are restyled in later sections. Cascade changes can cause regressions. |
| MEDIUM | Some source features are not reachable from the active component tree. | No active imports found for `LoginCredentialsForm`, `AddModForm`, `BuildPhaseManagement`, `BuildPhaseControls`, `BuildStatusPill`, or `VehicleBuildSummary`. Some actions (mod/diagnostic delete, separate purchase URL update, createMod) also lack active callers. This makes source capability differ from product capability. |
| MEDIUM | Timeline phase actions are partially orphaned. | Reorder/delete are invoked by `BuildPhaseManagement`, but that component is not mounted. Phase-status control is also unreferenced. Current card progress is derived from assigned mod statuses, distinct from stored phase status. |
| MEDIUM | Test coverage does not match the application’s risk surface. | No auth/ownership/RLS/storage/action/browser tests; only three pure helper tests. Highest-risk behavior is not automatically exercised in-repo. |
| MEDIUM | Dialog accessibility is inconsistent. | Generic `SheetDialog` and Specs handle Escape/backdrop/focus restoration but do not trap focus; other dialogs do not consistently support Escape or outside click. Some clickable rows use `role="button"` with interactive descendants. |
| LOW | Schema types are manually maintained. | `Database`/row interfaces are in `src/types/database.ts`; migrations can drift from types without generated-schema checks. |
| LOW | Multiple action files duplicate UUID/auth/ownership helper patterns. | Vehicles, mods, diagnostics, and timeline repeat similar validation and ownership checks. Duplication is understandable but increases consistency burden. |
| LOW | Environment-specific configuration is embedded. | `next.config.ts` contains one fixed GitHub Codespaces origin; this can become stale when ports/hostnames change. |
| LOW | Setup/deployment documentation is insufficient. | README is starter template; no env example, Supabase config, migration runbook, or deployment workflow found. |
| LOW | Client Supabase helper appears unused. | `src/lib/supabase/client.ts` exists but no imports were found. Most persistence currently flows through server actions. |
| LEARNING OPPORTUNITY | Distinguish derived status, stored phase status, and progress. | Build progress is mod-count based; phase status is a separate persisted field; the timeline card also derives a display status from assigned mods. |
| LEARNING OPPORTUNITY | Understand multi-step media writes. | Vehicle creation and photo upload are separate operations; photo replacement uses object upload + compare-and-set reference + cleanup/rollback. |
| LEARNING OPPORTUNITY | Understand public share boundaries. | A `SECURITY DEFINER` RPC is explicitly granted to anon/authenticated and returns a curated payload for enabled tokens; the route does not expose the private image or sensitive fields. |

This section identifies evidence and learning topics; no debt was changed or fixed.

---

## 17. Skills to learn from this project

Use the project as an answer key only **after** attempting each exercise manually. “Mastery proof” means you can explain and demonstrate it without copying the production implementation.

| Skill | Why it exists / where used | Prerequisite | Beginner exercise → manual rebuild exercise | Mastery proof / interview question |
|---|---|---|---|---|
| Terminal | Run tools and inspect project state. | Files/folders. | Print current directory → create and navigate an empty project folder. | Explain current working directory. What can a shell do that a code editor cannot? |
| File system | Source layout determines imports/routes. | Terminal basics. | Create `index.html` → organize a small `src` tree. | Trace an import. What is a relative path vs alias? |
| npm | Installs dependencies and runs scripts. | Terminal. | Read a package script → initialize package and add one dependency. | Explain package.json vs package-lock. Why commit the lockfile? |
| Project initialization | Generated scaffolds create a coherent toolchain. | npm basics. | Inspect generated files → initialize a clean Next/TypeScript app and explain each file. | Identify the files required to start and build. |
| HTML | Provides semantic page structure and accessible controls. | Files. | Build a vehicle details article → make a Garage page with headings, buttons, forms, and lists. | Why use a `<button>` instead of a clickable `<div>`? |
| CSS | Controls visual hierarchy, layout, and responsive behavior. | HTML. | Style one card → build the dark automotive design from tokens and responsive primitives. | Explain cascade, specificity, flex/grid, viewport units, focus, and media queries. |
| JavaScript | Adds calculations, events, and browser behavior. | HTML/CSS. | Format a price → calculate progress and filter a list. | Explain a pure function. What makes browser state different from persisted data? |
| TypeScript | Catches structural mistakes and models states. | JavaScript. | Type a vehicle object → define discriminated action results and statuses. | Why is `unknown` safer than `any` for untrusted input? |
| React components | Reuse view logic. | HTML/JS. | Extract a vehicle chip → compose Garage from small components. | Explain component boundaries and when not to extract. |
| Props | Pass data and callbacks down the component tree. | React components. | Render three cards from an array → pass vehicle/media/progress props. | Which component owns the data and why? |
| State | Represents UI state that changes over time. | Components/props. | Toggle a filter → manage selected vehicle, dialog, and draft state. | Which state belongs in the URL, server, or component? |
| Events | Connect user action to state/mutation. | State. | Handle a click → select vehicle and open an existing dialog. | Explain event propagation and why overlays can intercept clicks. |
| Forms | Collect typed user input. | HTML/events. | Add a labeled form → build vehicle/mod forms with loading/error states. | What validation belongs in HTML vs server? |
| Validation | Rejects malformed or unsafe input at trust boundaries. | Forms/JS. | Validate a VIN locally → validate every submitted field in a server action and database. | Why is client validation insufficient? |
| React data flow | Coordinates state across related components. | Props/state/events. | Lift a filter to a parent → coordinate Add Mod draft/review flow. | Avoiding stale state: when should the parent own state? |
| Next.js routing | Maps directories to routes and dynamic parameters. | HTML/React. | Add `/garage` → add `/garage/[vehicleId]`, loading boundary, and not-found handling. | How does `[vehicleId]` become a parameter? |
| Server/Client Components | Put data work on server and interactivity in browser. | React/Next routing. | Render static page server-side → pass serializable rows to a client workspace. | Why does `"use client"` change the module boundary? |
| Server Actions | Mutate server data from forms and client events. | Forms, server/client boundary. | Submit a validated in-memory action → persist a vehicle and refresh the route. | Where must auth and ownership be checked? |
| Databases | Persist structured data across sessions. | Objects/relationships. | Sketch vehicle/mod rows → design entities and referential integrity. | Why store `vehicle_id` on a mod? |
| SQL | Defines and queries relational data. | Database basics. | Select rows by user → write schema, FK, unique/check constraints, and indexes. | Explain `JOIN`, `WHERE`, `UNIQUE`, FK cascade, and transactions. |
| Supabase | Hosted Auth, Postgres, Storage, and RPC. | SQL and HTTP basics. | Query a sandbox table → implement cookie-bound server client and typed CRUD. | What does Supabase add beyond PostgreSQL? |
| Authentication | Establishes user identity. | HTTP/session basics. | Mock sign-in state → implement OTP sign-in and server `getUser()`. | How is an Auth cookie established and refreshed? |
| Authorization | Restricts identity to permitted records. | Authentication, SQL. | Reject a foreign vehicle ID → implement explicit owner checks and RLS. | If an attacker edits `vehicleId` in a request, what blocks them? |
| RLS | Enforces row access at the database layer. | SQL/auth. | Add owner-only SELECT policy → add CRUD policies and test two accounts. | Why keep RLS if actions already check `user_id`? |
| Storage | Persists image objects separately from relational rows. | HTTP/forms/auth. | Upload a local image → validate, store under owner/vehicle path, return signed URL, remove safely. | Why store a path instead of a binary blob in the vehicle row? |
| External APIs | Enrich user input with outside data. | HTTP/JSON/types. | Fetch a public endpoint → decode VIN with timeout, payload guards, and fallback. | What happens when the upstream API is unavailable? |
| Git | Preserves history and enables safe device handoff. | Terminal/files. | Make a tiny commit → practice fetch/pull/commit/push on one branch. | Explain `master` vs `origin/master`. |
| Testing | Makes behavior repeatable and regression-resistant. | Functions/types. | Test VIN normalization → add tests for calculations, actions, ownership, storage, and browser workflows. | What is unit vs integration vs E2E? |
| Debugging | Converts a symptom into a verified cause. | Terminal/testing. | Reproduce an invalid form → trace UI → action → query → policy with logs. | How do you distinguish a UI state bug from a server authorization failure? |
| Accessibility | Makes workflows usable with keyboard/assistive technology. | HTML/CSS/forms. | Label every control → test tabs/dialogs/errors at keyboard-only. | How do semantics, focus, and status text support screen readers? |
| Security | Protects secrets, sessions, data ownership, and uploads. | HTTP/auth/authz/SQL. | Identify trusted/untrusted values → threat-model one vehicle mutation. | Why is a UUID not authorization? |
| Deployment | Runs built code with correct environment and provider configuration. | Build/Git/env. | Build locally → deploy preview, verify logs/env/redirects, then production. | How do you roll back a bad deployment? |
| Architecture | Keeps responsibilities understandable as features grow. | All previous skills. | Draw a form-to-database trace → add one vertical slice with types/action/UI/tests. | Defend a boundary choice and explain tradeoffs. |

---

## 18. Professional rebuild order from an empty folder

The order is frontend-first, but introduces backend concepts through vertical slices rather than a disconnected “frontend then backend” rewrite.

1. **Empty folder and tools:** verify terminal, Node/npm, Git, editor; initialize repository. Nothing meaningful can be debugged until the environment is understood.
2. **Generated project tour:** scaffold Next + TypeScript; inspect `package.json`, lockfile, `src`, `app`, config, and run scripts before editing.
3. **First HTML page:** make a static page with semantic headings and a vehicle identity block.
4. **CSS foundation:** tokens, dark surface, type scale, spacing, focus state, and a 320px-safe page shell.
5. **Static Garage:** use handwritten, clearly labelled sample data only in the learning copy; do not copy it into production. Build empty/loading/vehicle states.
6. **Components and props:** extract vehicle identity, status badge, and cost summary; pass data through props.
7. **Lists and filters:** add status/category filtering with pure functions and keyboard-accessible controls.
8. **JavaScript calculations:** derive costs, counts, and progress; test zero and mixed-status cases.
9. **Forms/events:** make a mod draft form, controlled fields, status selection, validation messages, and cancel/save actions.
10. **TypeScript model:** type `Vehicle`, `Mod`, statuses, form input, and `ActionResult`; use `unknown` at boundaries.
11. **In-memory CRUD:** add/edit/delete a vehicle/mod in local state; establish expected behavior before persistence.
12. **App Router:** split Garage, Build, Profile, login, and shared route; add dynamic vehicle route and loading/error boundaries.
13. **Server/client boundary:** keep route data loading on server, keep interactive controls in client components, pass serializable props.
14. **Database design and SQL:** draw ER map; add vehicle/mod tables, FK/check/unique constraints and indexes in a local learning database.
15. **Supabase SSR + RLS:** configure a sandbox project; create server client and owner policies before exposing CRUD.
16. **Auth vertical slice:** implement sign-in/out and session-aware route, then make every action derive the user on the server.
17. **Persistent vehicle CRUD:** validate and persist one owned vehicle, including duplicate VIN and no-VIN paths.
18. **Persistent modification flow:** add/edit status, price, URL, notes; calculate totals from stored rows; test cross-user denial.
19. **Photo storage:** private bucket, safe file checks, owner path rules, signed URLs, removal and failure cleanup.
20. **VIN API slice:** use mocked response first, then live NHTSA; validate upstream JSON, timeout, cache suggestions, preserve manual entry.
21. **Diagnostics and timeline:** add manual diagnostic CRUD, then phases and mod assignment; keep live OBD clearly out of scope.
22. **Sharing slice:** curated read-only payload, unguessable token, revoke/disable path, and privacy review before public route.
23. **Errors/loading/empty states:** cover each query/action with separate unavailable, no-data, pending, and success states.
24. **Automated tests:** pure calculators first, then action validation, DB/RLS integration, and authenticated browser workflows.
25. **Accessibility and responsive verification:** keyboard, screen reader semantics, contrast, dialog focus, reduced motion, narrow and real mobile checks.
26. **Security pass:** threat-model session, ownership, RLS, file upload, secrets, public share, and redirect handling; test both allowed and denied paths.
27. **Deployment:** preview deployment, environment variables, Supabase redirect/storage setup, smoke tests, then production.
28. **Refactor and maintain:** remove dead paths, group CSS, generate/check database types, document architecture and deployment, add CI.
29. **Interview explanation:** draw system/data flow, demo a vertical slice, explain tradeoffs/failures and distinguish verified from planned features.

Each later stage unlocks only after the previous slice works and can be explained. Avoid copying this production code into the rebuild; use it as a comparison after a manual attempt.

---

## 19. Professional mission roadmap

The roadmap below is intentionally incremental. “Files” refer to the **new learning project**, not new files to create in this repository. For each mission, type the smallest amount of code yourself; AI should ask questions and review before supplying a complete solution.

### Phase 0 — Environment and ownership

#### Mission 1 — Empty Folder, Terminal, and Git

- **WHY IT EXISTS:** Establish a reproducible workspace and safe history before code.
- **CONCEPT / CAR MOD CONNECTION:** Current repo is a Git working copy with `master` tracking `origin/master`.
- **FILES CREATED / EDITED:** Create empty folder, initialize Git, add `.gitignore`; no app files yet.
- **WHAT I TYPE MANUALLY:** `mkdir`, `cd`, `git init`, `git status`, create first file, stage/commit.
- **ACCEPTANCE / HOW I TEST:** Explain current directory and confirm one clean commit.
- **COMMON FAILURE / DEBUGGING TASK:** Initializing Git in the wrong folder; use `pwd`/`Get-Location` and `git status`.
- **GIT CHECKPOINT:** “chore: initialize learning project”.
- **EXPLAIN / MASTERY:** What is a working tree vs commit? Show the repository root.
- **NEXT UNLOCK:** npm/project setup. **AI mode:** Follow.

#### Mission 2 — Initialize and Read the Generated Project

- **WHY IT EXISTS:** Generated scaffolds are tools, not magic.
- **CONCEPT / CAR MOD CONNECTION:** Compare the learning project’s package/config/layout with the production [`package.json`](../package.json) and [`layout.tsx`](../src/app/layout.tsx).
- **FILES:** Scaffold app; do not change generated files until each role is named.
- **WHAT I TYPE:** Initialization command and one script invocation.
- **ACCEPTANCE / TEST:** Run dev server and identify entry page, styles, compiler config, lockfile.
- **FAILURE / DEBUG:** Missing package or wrong version; read terminal error and package scripts.
- **GIT:** Commit untouched scaffold.
- **EXPLAIN / MASTERY:** Which files are generated and which should be source-controlled?
- **NEXT:** First page. **AI mode:** Follow → Fill blanks.

### Phase 1 — Web foundations

#### Mission 3 — Semantic Vehicle Page

- **WHY:** Learn document structure before adding framework abstractions.
- **CONCEPT / CONNECTION:** Vehicle identity card maps to the Build hero/profile hierarchy.
- **FILES:** Create one page and one stylesheet.
- **TYPE:** HTML landmarks, headings, lists, buttons, labels.
- **ACCEPTANCE / TEST:** Keyboard through every control; headings form a useful outline.
- **FAILURE / DEBUG:** Clickable text implemented as a `div`; inspect semantics with keyboard.
- **GIT:** Commit the static semantic page.
- **EXPLAIN / MASTERY:** Why is a real button better than `onclick` on a generic element?
- **NEXT:** CSS foundation. **AI mode:** Fill blanks.

#### Mission 4 — Dark Automotive Design Tokens

- **WHY:** Styling becomes coherent when color/spacing decisions are explicit.
- **CONCEPT / CONNECTION:** Recreate near-black, white, lime, status colors from production tokens without copying all CSS.
- **FILES:** Edit stylesheet; create a tiny token section.
- **TYPE:** CSS variables, typography, spacing, borders, hover/focus.
- **ACCEPTANCE / TEST:** Readable contrast, visible focus, no horizontal overflow at 320/390px.
- **FAILURE / DEBUG:** Overusing glow/rounded cards; inspect hierarchy and computed styles.
- **GIT:** Commit token baseline.
- **EXPLAIN / MASTERY:** Which token changes all accent buttons?
- **NEXT:** Static Garage. **AI mode:** Fill blanks.

#### Mission 5 — Static Garage Composition

- **WHY:** Visual hierarchy must work before dynamic data.
- **CONCEPT / CONNECTION:** Vehicle as hero; secondary build progress and actions.
- **FILES:** Create Garage page and small static vehicle component; label sample data as learning-only.
- **TYPE:** HTML/CSS layout, responsive shell, image object-fit.
- **ACCEPTANCE / TEST:** Hero remains dominant and layout fits mobile/desktop.
- **FAILURE / DEBUG:** Fixing crop by stretching image; inspect object-fit and frame dimensions.
- **GIT:** Commit static Garage.
- **EXPLAIN / MASTERY:** Why use `contain` for whole-car visibility vs `cover` for a background?
- **NEXT:** React components. **AI mode:** Fill blanks → Modify.

### Phase 2 — React and client behavior

#### Mission 6 — Components and Props

- **WHY:** Split repeated UI without losing data flow.
- **CONCEPT / CONNECTION:** Extract vehicle chip, status badge, summary.
- **FILES:** Create components; edit Garage page to compose them.
- **TYPE:** Function components and typed props.
- **ACCEPTANCE / TEST:** Render two distinct vehicle props; no component hardcodes identity.
- **FAILURE / DEBUG:** Component reads data from hidden globals; inspect its props and call site.
- **GIT:** Commit component extraction.
- **EXPLAIN / MASTERY:** Which values flow down and which callbacks flow up?
- **NEXT:** Lists and filters. **AI mode:** Modify.

#### Mission 7 — Lists, Status, and Filters

- **WHY:** Inventory becomes useful when it can be narrowed without mutation.
- **CONCEPT / CONNECTION:** Wishlist/Ordered/Installed and category groups.
- **FILES:** Create typed sample records and filter helpers.
- **TYPE:** `.map`, `.filter`, stable keys, `aria-pressed`.
- **ACCEPTANCE / TEST:** Filter combinations return correct rows; empty state is clear.
- **FAILURE / DEBUG:** Filtering only the rendered subset causes wrong counts; calculate counts from full data.
- **GIT:** Commit filters.
- **EXPLAIN / MASTERY:** Why should filtering not change the stored array?
- **NEXT:** Calculations. **AI mode:** Modify.

#### Mission 8 — Derived Costs and Progress

- **WHY:** Understand business definitions before persistence.
- **CONCEPT / CONNECTION:** Installed cost, planned cost, build and fleet progress.
- **FILES:** Create pure calculation module and focused tests.
- **TYPE:** Number sums, zero guards, rounding, USD formatting.
- **ACCEPTANCE / TEST:** Test empty list, mixed states, zero-cost part, multiple vehicles.
- **FAILURE / DEBUG:** Including Ordered costs in Installed; verify formula against explicit examples.
- **GIT:** Commit calculations/tests.
- **EXPLAIN / MASTERY:** Why is fleet progress an average of per-vehicle progress here?
- **NEXT:** Forms/state. **AI mode:** Modify → Debug.

#### Mission 9 — Forms and Controlled State

- **WHY:** User input requires predictable state and useful feedback.
- **CONCEPT / CONNECTION:** Vehicle intake and mod entry.
- **FILES:** Create a form component; edit parent state owner.
- **TYPE:** Labels, inputs, controlled value, submit/cancel, pending/error.
- **ACCEPTANCE / TEST:** Add one in-memory mod, reject blank name/negative price.
- **FAILURE / DEBUG:** Mutating state arrays; use a new array/object and inspect render.
- **GIT:** Commit form slice.
- **EXPLAIN / MASTERY:** What state belongs in the form and what belongs in its parent?
- **NEXT:** TypeScript. **AI mode:** Debug.

### Phase 3 — TypeScript and Next.js

#### Mission 10 — Domain Types and Action Results

- **WHY:** Model valid states and make errors explicit.
- **CONCEPT / CONNECTION:** `ModStatus`, `Vehicle`, `ActionResult<T>`.
- **FILES:** Create shared type modules; annotate functions.
- **TYPE:** Literal unions, optional/null, narrowing, discriminated unions.
- **ACCEPTANCE / TEST:** Compiler rejects invalid status and prevents reading data on failure.
- **FAILURE / DEBUG:** Using `any` to silence an error; narrow `unknown`.
- **GIT:** Commit type boundary.
- **EXPLAIN / MASTERY:** Difference between null, optional, and absent.
- **NEXT:** In-memory CRUD. **AI mode:** Debug → pseudocode.

#### Mission 11 — In-Memory CRUD Vertical Slice

- **WHY:** Separate UI interaction bugs from database complexity.
- **CONCEPT / CONNECTION:** Add/edit/delete a vehicle/mod in local state.
- **FILES:** Create state owner and focused forms/cards.
- **TYPE:** Typed IDs and immutable updates.
- **ACCEPTANCE / TEST:** Reload loses data by design; all actions work in the current session.
- **FAILURE / DEBUG:** A form resets before parent records the result; trace event order.
- **GIT:** Commit working CRUD.
- **EXPLAIN / MASTERY:** What is missing to persist across refresh?
- **NEXT:** Routes. **AI mode:** Pseudocode.

#### Mission 12 — App Router and Dynamic Build Route

- **WHY:** A vehicle build deserves a stable URL and server boundary.
- **CONCEPT / CONNECTION:** `/garage` and `/garage/[vehicleId]`.
- **FILES:** Create `app/layout`, Garage, Build pages, loading/error presentation.
- **TYPE:** Route params, links, Suspense, not-found.
- **ACCEPTANCE / TEST:** Directly load a valid/invalid vehicle URL.
- **FAILURE / DEBUG:** Treating client selection as route state; inspect URL and server params.
- **GIT:** Commit route skeleton.
- **EXPLAIN / MASTERY:** How does folder structure map to URL?
- **NEXT:** Server/client split. **AI mode:** Pseudocode.

#### Mission 13 — Server and Client Components

- **WHY:** Server should load private data; browser should own only necessary interaction.
- **CONCEPT / CONNECTION:** Production route loads rows then passes props into client workspace.
- **FILES:** Convert data page to server; isolate interactive components.
- **TYPE:** Serializable props, `"use client"`, request-time boundaries.
- **ACCEPTANCE / TEST:** Server-only module is not imported into client bundle; page has pending UI.
- **FAILURE / DEBUG:** Putting `useState` in server component; split at interaction boundary.
- **GIT:** Commit boundary.
- **EXPLAIN / MASTERY:** Why does a Server Component not automatically mean authorized?
- **NEXT:** Server Actions. **AI mode:** Pseudocode → requirements.

#### Mission 14 — Server Action and Validation

- **WHY:** Persisted mutations need server validation and identity.
- **CONCEPT / CONNECTION:** Vehicle create/edit action.
- **FILES:** Create action and schema/parser helper; connect form.
- **TYPE:** `FormData`, typed response, try/error, cache refresh.
- **ACCEPTANCE / TEST:** Valid save works; malformed fields return visible error; no unhandled exception.
- **FAILURE / DEBUG:** Trusting HTML `required`; submit crafted values and verify server rejects.
- **GIT:** Commit mutation slice.
- **EXPLAIN / MASTERY:** Which fields can an attacker alter in a browser?
- **NEXT:** SQL. **AI mode:** Requirements.

### Phase 4 — Persistence and security

#### Mission 15 — Relational Schema and SQL

- **WHY:** Model ownership and integrity where the data lives.
- **CONCEPT / CONNECTION:** User → vehicles → mods; statuses and costs.
- **FILES:** Create migration SQL; record a relationship diagram.
- **TYPE:** PK/FK/unique/check/index/cascade.
- **ACCEPTANCE / TEST:** Invalid VIN/status/negative price rejected by DB, not only UI.
- **FAILURE / DEBUG:** Migration order or duplicate data; inspect SQL error and constraint.
- **GIT:** Commit migration separately.
- **EXPLAIN / MASTERY:** What happens to mods when a vehicle is deleted?
- **NEXT:** Supabase + RLS. **AI mode:** Requirements.

#### Mission 16 — Supabase SSR, Auth, and RLS

- **WHY:** Persist user-owned data without trusting the browser.
- **CONCEPT / CONNECTION:** Cookie session, proxy, `getUser`, `auth.uid()` policies.
- **FILES:** Create server client, Proxy, policies; no service key in client.
- **TYPE:** Environment names, typed client, safe result.
- **ACCEPTANCE / TEST:** Two test accounts cannot read/update each other’s vehicles.
- **FAILURE / DEBUG:** Proxy protects a page but action remains callable; test the action directly.
- **GIT:** Commit auth and RLS in reviewable units.
- **EXPLAIN / MASTERY:** Distinguish authentication, authorization, and RLS.
- **NEXT:** Persistent CRUD. **AI mode:** Requirements → debug.

#### Mission 17 — Persistent Vehicle CRUD and VIN

- **WHY:** Connect the first real vertical slice.
- **CONCEPT / CONNECTION:** Add, list, edit, delete, VIN duplicate prevention.
- **FILES:** Vehicle types/actions/forms and migration tests.
- **TYPE:** Server validation + database constraint + user-friendly duplicate error.
- **ACCEPTANCE / TEST:** Own-user CRUD works; foreign IDs fail; manual no-VIN case works.
- **FAILURE / DEBUG:** Duplicate check only in UI; inspect DB unique constraint.
- **GIT:** Commit a full tested slice.
- **EXPLAIN / MASTERY:** Why check owner in both action and RLS?
- **NEXT:** Mod CRUD and totals. **AI mode:** Debug/requirements.

#### Mission 18 — Mod Inventory and Financial Metrics

- **WHY:** Build the core product workflow.
- **CONCEPT / CONNECTION:** Batch add, edit, status, filters, installed/planned costs.
- **FILES:** Mod action, list, edit sheet, calculator tests.
- **TYPE:** Unknown payload parsing, status union, update and refresh.
- **ACCEPTANCE / TEST:** Cost/status changes persist and totals recalculate; owner check enforced.
- **FAILURE / DEBUG:** Summary stale after update; trace action result, revalidation, router refresh.
- **GIT:** Commit mutation, then calculation/filter tests.
- **EXPLAIN / MASTERY:** Why compute totals instead of storing duplicate totals?
- **NEXT:** Media. **AI mode:** Debug → from pseudocode.

#### Mission 19 — Private Photo Storage

- **WHY:** Vehicle photos are private user data and need a separate lifecycle.
- **CONCEPT / CONNECTION:** Private bucket, validation, signed URLs, replacement/removal.
- **FILES:** Storage migration, media helper/actions, manager component.
- **TYPE:** MIME allowlist, signature, size, path ownership, cleanup.
- **ACCEPTANCE / TEST:** User A cannot read User B’s photo; remove/replacement failures keep coherent references.
- **FAILURE / DEBUG:** DB points to nonexistent object; trace write order and rollback.
- **GIT:** Commit storage policy before UI.
- **EXPLAIN / MASTERY:** Why is the signed URL short-lived and why store object path?
- **NEXT:** External API. **AI mode:** Pseudocode → independent debugging.

### Phase 5 — Integrations, quality, and release

#### Mission 20 — NHTSA VIN Decode and Suggestions

- **WHY:** External data should assist, never block manual entry.
- **CONCEPT / CONNECTION:** vPIC decode, cached Make/Model suggestions, barcode input.
- **FILES:** API helper, typed payload guards, UI state/error copy.
- **TYPE:** Timeout, status, JSON shape, optional fields.
- **ACCEPTANCE / TEST:** Mock success/malformed/timeout and preserve manual override.
- **FAILURE / DEBUG:** Assuming third-party field always exists; inspect runtime payload.
- **GIT:** Commit with pure normalization tests.
- **EXPLAIN / MASTERY:** Which values are authoritative and what if NHTSA is down?
- **NEXT:** Diagnostics/timeline. **AI mode:** Independent with review.

#### Mission 21 — Manual Diagnostics and Build Timeline

- **WHY:** Add related but distinct records without pretending to have live telemetry.
- **CONCEPT / CONNECTION:** Diagnostic statuses, phases, assignment, progress, recent history.
- **FILES:** Types/actions/migrations/components/calculators.
- **TYPE:** Ownership across vehicle/phase/mod, nullable `phase_id`, status transitions.
- **ACCEPTANCE / TEST:** Owner can add/resolve/assign; other owner cannot; progress excludes unassigned mods.
- **FAILURE / DEBUG:** Confusing phase completion with installed-mod progress; test separately.
- **GIT:** Commit diagnostic slice, then timeline slice.
- **EXPLAIN / MASTERY:** Is this OBD hardware data? Explain the difference.
- **NEXT:** Public sharing. **AI mode:** Independent; AI asks for evidence.

#### Mission 22 — Read-Only Public Build Sharing

- **WHY:** Share a safe view without leaking private vehicle data.
- **CONCEPT / CONNECTION:** Token, enable/disable, curated payload, anonymous route.
- **FILES:** Share schema/RPC/action/public page and privacy test.
- **TYPE:** Runtime validation of RPC payload; token checks.
- **ACCEPTANCE / TEST:** Public route exposes only approved fields; disabled token becomes unavailable; owner can revoke.
- **FAILURE / DEBUG:** Selecting `*` from private tables; inspect exact payload.
- **GIT:** Security review before commit.
- **EXPLAIN / MASTERY:** Why does a secret token not replace output minimization?
- **NEXT:** Quality suite. **AI mode:** Requirements/independent.

#### Mission 23 — Automated Testing and Accessibility

- **WHY:** Existing functionality needs regression protection.
- **CONCEPT / CONNECTION:** Unit → integration/RLS → browser tests; keyboard/a11y testing.
- **FILES:** Tests/configuration only as needed; do not install tools without a clear requirement.
- **TYPE:** Test deterministic logic, denied access, forms, dialogs, viewports.
- **ACCEPTANCE / TEST:** CI runs focused test suite; critical flows have passing test evidence.
- **FAILURE / DEBUG:** Tests only assert implementation constants; test user-observable behavior.
- **GIT:** Commit test infrastructure separately.
- **EXPLAIN / MASTERY:** Which bug class does each layer catch?
- **NEXT:** Deploy. **AI mode:** Independent; AI reviews gaps.

#### Mission 24 — Production Deployment and Operations

- **WHY:** A local app is not a production service.
- **CONCEPT / CONNECTION:** Preview, production env, redirects, schema, logs, rollback.
- **FILES:** Deployment configuration/runbook/CI as selected.
- **TYPE:** Secrets are configured in provider, not committed; smoke-test checklist.
- **ACCEPTANCE / TEST:** Preview workflow works with a real test user; migration and rollback process documented.
- **FAILURE / DEBUG:** Preview works but production redirect/storage config differs; compare environment settings.
- **GIT:** Tag a known-good release only after approval.
- **EXPLAIN / MASTERY:** Identify the deployed commit and rollback method.
- **NEXT:** Refactor/interview. **AI mode:** Independent.

#### Mission 25 — Refactor, Own, and Explain

- **WHY:** A professional project must be understandable by its maintainer.
- **CONCEPT / CONNECTION:** Remove dead paths, organize CSS, align generated types/migrations, document decisions.
- **FILES:** Refactor only after tests protect behavior; add architecture/runbook docs.
- **TYPE:** Small changes, clear diffs, migration discipline.
- **ACCEPTANCE / TEST:** Explain one end-to-end feature without AI and make a small safe change.
- **FAILURE / DEBUG:** Broad rewrite before understanding dependencies; require a trace and baseline first.
- **GIT:** Small reversible commits; no unrelated formatting diff.
- **EXPLAIN / MASTERY:** Defend one security boundary, one calculation, one failure-handling decision.
- **NEXT:** Interview practice / independent feature work. **AI mode:** Build from requirements; AI is reviewer only.

---

## 20. Learning method and AI contract

Progress through these modes deliberately:

1. **Follow:** AI explains a concept and demonstrates one tiny example.
2. **Fill in blanks:** AI provides structure with deliberate gaps; you type the missing logic.
3. **Modify:** Start from a small working implementation and change a requirement.
4. **Debug:** AI describes symptoms or tests; you trace and fix the cause.
5. **Pseudocode:** You design steps first, then write code.
6. **Requirements:** AI gives acceptance criteria, not implementation.
7. **Independent build:** You plan, implement, test, and explain without AI-generated code.
8. **Explain and defend:** Use the production project as answer key and justify tradeoffs.

**Recommended AI role:** teacher, reviewer, question-asker, debugging coach, and security-minded senior engineer. Ask for the smallest next hint, not a complete implementation. You type the code. Before reading a production file, make a manual attempt and write down what you expect to find.

For each mission, preserve:

- A short requirements checklist.
- Your own handwritten pseudocode.
- The test cases you chose and why.
- A Git checkpoint.
- A five-minute verbal explanation.

Only then compare your learning project with the relevant production files. Car Mod Tracker is the answer key and end result—not a code dump to paste into an empty folder.

---

## 21. Sole-developer handoff

### First 30 minutes

1. Read this handoff’s executive summary, route map, auth section, and feature traces.
2. Read `.github/copilot-instructions.md`, `package.json`, `src/app/layout.tsx`, and `src/proxy.ts`.
3. Draw the route and data-flow map from `/login` to `/garage` to `/garage/[vehicleId]`.
4. Identify which features are real, which are manually entered, and which are placeholders.
5. Do not inspect `.env.local` contents in shared notes or paste secrets into AI prompts.

### First day

1. Read the Top 15 files in order, then inspect the relevant migrations for the feature you plan to touch.
2. Trace one read path and one mutation end-to-end: page → component → action → Supabase → result → refresh.
3. Understand Supabase server client, session identity, explicit ownership checks, RLS, and the service-role exception for account deletion.
4. Make no changes to auth, RLS, schema, media lifecycle, or global CSS until you can explain their current invariants.
5. Use the existing lint/type/build/test scripts only when requested/appropriate; do not infer passing status from configuration.

### First week

- Build a feature map with current behavior, owner, data source, failure state, and tests.
- Choose a small isolated improvement; write acceptance criteria and failure cases first.
- Add or update a test for the behavior, then make a minimal vertical-slice change.
- Manually test signed-in/out, owner/non-owner, empty/error/success, mobile/desktop, and keyboard paths relevant to the change.
- Record decisions in project documentation and use small commits.
- Confirm actual GitHub, Supabase, and Vercel settings in their dashboards before changing production.

### What not to casually change

- `src/proxy.ts`, cookie/session callbacks, auth recovery, or login redirects.
- RLS policies, FK/unique/check constraints, migration order, and shared-build RPC.
- `SUPABASE_SERVICE_ROLE_KEY` handling or any client/server boundary.
- Storage path conventions, file validation, signed URL behavior, cleanup/rollback ordering.
- Vehicle ownership filters and action validation.
- Core formulas without defining their edge cases and updating tests.
- Global `globals.css` stacking/viewport rules without checking all affected dialogs and mobile states.

### Safe feature workflow

1. State the observable requirement and what must remain unchanged.
2. Inspect the owning route/component/action/types/migration/tests.
3. Trace current state and ownership before editing.
4. Write the smallest implementation and focused tests.
5. Check the diff for unrelated files and accidental secrets.
6. Run the exact relevant validation; report what ran and what did not.
7. Manually test the affected workflow.
8. Commit only when explicitly ready; deploy only through the verified release process.

### Interview preparation

Be able to draw and explain:

```text
Browser form
  → Client Component
  → Server Action (parse + validate + getUser + ownership)
  → Supabase SSR client
  → PostgreSQL/RLS or private Storage/NHTSA
  → ActionResult + revalidation
  → refreshed UI
```

Then answer: What is trusted? What is untrusted? What does RLS add? What happens on an upstream timeout? How are costs calculated? What does “OBD-II” mean in this app today? Which features are missing? How would you test a cross-user access denial? What commit is deployed? Do not claim the last answer until a deployment record verifies it.

---

## Audit closeout

- **Files created:** [`docs/CAR_MOD_TRACKER_TECHNICAL_HANDOFF.md`](./CAR_MOD_TRACKER_TECHNICAL_HANDOFF.md)
- **Existing application files changed:** None.
- **Validation run:** None, as requested for this documentation-only audit; no tests/build/lint/type check were run.
- **External verification:** Supabase, NHTSA, GitHub Actions settings, Codespaces state, and Vercel deployment state remain **UNVERIFIED**.
- **Recommended first rebuild mission:** Mission 1 — Empty Folder, Terminal, and Git. Start with the workspace and a clean checkpoint; do not begin with authentication or a database.
