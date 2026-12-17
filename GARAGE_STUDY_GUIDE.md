# Garage Study Guide

This guide describes the existing Garage at `/garage` (the fleet overview), not an individual vehicle's Open Build page. The source of truth is the application code linked below.

## 1. Component hierarchy

```text
src/app/garage/page.tsx
└── GaragePage
    └── GarageContent (loads real vehicle and modification summary data)
        └── GarageDashboard
            ├── VehicleVisual (selected vehicle showroom background)
            ├── GarageHomeHeader
            │   └── GarageSpecsControl
            ├── GarageFleetSummary (Fleet Progress)
            ├── GarageVehicleCarousel
            │   ├── useGarageVehicleCarousel (selection and swipe/scroll behavior)
            │   └── VehicleCarouselSlide
            │       └── VehicleCard
            │           ├── VehicleVisual (vehicle thumbnail)
            │           └── EditVehicleModal (when requested)
            ├── GarageTelemetryHud (selected vehicle metrics and OBD count)
            ├── GarageBottomNavigation
            └── AddVehicleModal (when requested)
```

`GaragePage` is the route entry. It loads vehicles and modification summaries through existing server actions, then passes those results into `GarageDashboard`; it does not define the dashboard's visual layout.

## 2. Relevant source files

- [`src/app/garage/page.tsx`](./src/app/garage/page.tsx) — route entry, loading state, and server-side data loading.
- [`src/components/garage/garage-dashboard.tsx`](./src/components/garage/garage-dashboard.tsx) — main Garage composition, active vehicle selection, showroom, and modal state.
- [`src/components/garage/garage-home-header.tsx`](./src/components/garage/garage-home-header.tsx) — Edit Vehicle and Add Vehicle header actions.
- [`src/components/garage/garage-specs-control.tsx`](./src/components/garage/garage-specs-control.tsx) — opens the existing vehicle edit modal.
- [`src/components/garage/garage-fleet-summary.tsx`](./src/components/garage/garage-fleet-summary.tsx) — Fleet Progress aggregation and progress bar.
- [`src/components/garage/garage-vehicle-carousel.tsx`](./src/components/garage/garage-vehicle-carousel.tsx) — carousel viewport, slides, and next-vehicle action.
- [`src/components/garage/use-garage-vehicle-carousel.ts`](./src/components/garage/use-garage-vehicle-carousel.ts) — keeps the selected vehicle centered and handles scrolling, selection, and reduced motion.
- [`src/components/garage/vehicle-carousel-slide.tsx`](./src/components/garage/vehicle-carousel-slide.tsx) — adds accessible slide semantics and connects each vehicle to its card.
- [`src/components/garage/vehicle-card.tsx`](./src/components/garage/vehicle-card.tsx) — vehicle thumbnail, selection control, Open Build link, progress value, and edit action.
- [`src/components/garage/vehicle-visual.tsx`](./src/components/garage/vehicle-visual.tsx) — uploaded vehicle photo loading/error behavior.
- [`src/components/garage/vehicle-image-placeholder.tsx`](./src/components/garage/vehicle-image-placeholder.tsx) — labelled placeholder shown while a photo loads, when it fails, or when no photo exists.
- [`src/components/garage/garage-telemetry-hud.tsx`](./src/components/garage/garage-telemetry-hud.tsx) — selected vehicle's installed/planned costs, mod count, and diagnostic count.
- [`src/components/garage/garage-bottom-navigation.tsx`](./src/components/garage/garage-bottom-navigation.tsx) — Profile, Garage, and disabled Community navigation.
- [`src/lib/build-telemetry.ts`](./src/lib/build-telemetry.ts) — shared calculation for installed/planned costs and build progress.
- [`src/types/garage.ts`](./src/types/garage.ts) and [`src/types/vehicle-media.ts`](./src/types/vehicle-media.ts) — types for Garage summaries and vehicles with photo URLs.
- [`src/app/globals.css`](./src/app/globals.css) — Garage layout, component styling, image presentation, and responsive overrides.

## 3. How the main sections fit together

### Route and real data

The route calls `getUserVehicles()` and `getGarageModSummaries()` concurrently. It handles vehicle-load failure with an error page and passes successful results to the dashboard. The dashboard renders the same structure for an empty garage, replacing vehicle-dependent sections with an Add Vehicle prompt.

### Showroom and vehicle imagery

`GarageDashboard` finds the selected vehicle and renders its visual behind the dashboard content. If there is a photo, two `VehicleVisual` instances create a blurred backdrop and a contained foreground image. The backdrop is decorative and hidden from assistive technology.

`VehicleVisual` uses Next.js `Image` with `fill` and the existing signed `photoUrl`; it does not query storage itself. While loading, it shows `VehicleImagePlaceholder`. If the image fails or is absent, it shows the labelled placeholder instead. The small vehicle carousel thumbnail reuses this same component.

### Header and vehicle controls

`GarageHomeHeader` places `GarageSpecsControl` beside Add Vehicle. The former opens the existing Edit Vehicle modal; Add Vehicle opens the existing creation modal managed by the dashboard.

### Fleet Progress

`GarageFleetSummary` calculates the average installed-mod percentage across vehicles from the real modification summaries and displays it as a progress bar. It also exposes installed and planned fleet totals as data attributes. The selected vehicle's visible INST, PLAN, MODS, and OBD metrics are a separate section: `GarageTelemetryHud`. Its diagnostic count is loaded with the existing diagnostic action.

### Vehicle cards and navigation

`GarageVehicleCarousel` maps the real vehicles into accessible slides. Each slide renders a `VehicleCard`; selecting its thumbnail changes the active vehicle, while its name opens that vehicle's `/garage/[vehicleId]` Build page. On mobile, horizontal touch scrolling and scroll snapping are supported by the carousel styles and hook. The fixed bottom nav links to Profile and Garage; Community is intentionally disabled.

## 4. Important Garage CSS selectors

All selectors below are in [`src/app/globals.css`](./src/app/globals.css) and correspond to the JSX above:

- `.garage-hub` — page-level dark surface, viewport sizing, isolation, and bottom-nav clearance.
- `.garage-hub__showroom`, `.garage-hub__showroom-backdrop`, `.garage-hub__showroom-foreground` — layered, fixed vehicle image treatment behind the page content.
- `.garage-home-header`, `.garage-home-header__specs`, `.garage-home-header__add` — header row and its two actions.
- `.garage-hub__content` — centered content width and side padding.
- `.fleet-telemetry` and its `__top-row`, `__title-group`, `__percent`, and `__track` elements — Fleet Progress panel and progress bar.
- `.garage-hub__carousel-dock` — positioning of the vehicle selector near the bottom of the viewport.
- `.garage-carousel`, `.garage-carousel__viewport`, `.garage-carousel__track`, `.garage-carousel__slide` — horizontally scrollable vehicle carousel and slide sizing.
- `.garage-vehicle-chip`, `.garage-vehicle-chip__thumbnail`, `.garage-vehicle-chip__details`, `.garage-vehicle-chip__name`, `.garage-vehicle-chip__progress` — current compact vehicle-card presentation.
- `.vehicle-visual`, `.vehicle-visual__photo`, `.vehicle-visual__loading-fallback`, `.vehicle-visual__frame` — vehicle photo and its loading/placeholder layers. The Garage showroom photo uses `object-fit: contain` in front and a blurred `cover` image behind it.
- `.garage-telemetry-hud`, `.garage-telemetry-hud__grid`, `.garage-telemetry-hud__metric` — selected-vehicle metrics.
- `.garage-home-nav` and `.garage-home-nav > *` — fixed bottom navigation, active state, and safe-area offset.
- `.garage-hub-empty` and its child selectors — no-vehicle state.

When studying CSS, search the full stylesheet for a selector: later responsive rules can override its base values.

## 5. How the layout adapts to mobile

- The Garage shell uses `100svh`/`100dvh`, hides horizontal overflow, and reserves bottom space for navigation.
- The main content and carousel use viewport-aware maximum widths and narrow-screen side padding.
- The vehicle selector is a horizontal, touch-friendly carousel; the selected slide is wider, and the active vehicle is centered after selection or scrolling.
- The bottom navigation is fixed and its `bottom` position includes `env(safe-area-inset-bottom)`.
- At widths of `640px` and above, header and navigation alignment and vehicle-image height change.
- At widths of `380px` and below, the Fleet Progress explanatory subtitle is hidden to preserve room.
- At widths of `360px` and below, header and content padding receive narrow-screen adjustments.
- A short-landscape media query adjusts spacing and control sizes for limited vertical room.

## 6. Suggested manual recreation order

1. Make a route component that loads real data and has loading/error states.
2. Build the dashboard shell and its empty-garage state.
3. Add the header and its existing Add/Edit Vehicle actions.
4. Add the fixed vehicle showroom and a reusable image/loading/fallback component.
5. Add the Fleet Progress calculation and accessible progress bar.
6. Add the vehicle carousel, vehicle card, and selection/open-build behavior.
7. Add the active-vehicle telemetry and diagnostic count.
8. Add the bottom navigation with safe-area spacing.
9. Add responsive rules for touch scrolling, small widths, and short landscape viewports.
10. Compare your result with the real rendered `/garage` page at mobile and desktop sizes.

This is a learning reference only; it does not duplicate the production application or its data.
