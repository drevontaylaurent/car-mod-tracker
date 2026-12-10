"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BuildHeader } from "@/components/garage/build-header";
import { AddModDialog } from "@/components/mods/add-mod-dialog";
import { ModList } from "@/components/mods/mod-list";
import { BuildSummary } from "@/components/mods/build-summary";
import {
  BuildSectionNavigation,
  type ActiveBuildSection,
} from "@/components/garage/build-section-navigation";
import { VehicleMediaStage } from "@/components/garage/vehicle-media-stage";
import { VehicleProfilePanel } from "@/components/garage/vehicle-profile-panel";
import { VehicleDiagnosticTracker } from "@/components/diagnostics/vehicle-diagnostic-tracker";
import { BuildTimeline } from "@/components/timeline/build-timeline";
import type { BuildPhase } from "@/types/build-timeline";
import type { GarageModSummary } from "@/types/garage";
import type { Mod, ModStatus } from "@/types/database";
import type { VehicleDiagnostic } from "@/types/diagnostics";
import type { VehicleWithMedia } from "@/types/vehicle-media";

interface VehicleBuildWorkspaceProps {
  vehicle: VehicleWithMedia;
  otherVehicles: VehicleWithMedia[];
  mods: Mod[];
  modSummaries: GarageModSummary[];
  diagnostics: VehicleDiagnostic[] | null;
  diagnosticsError: string | null;
  phases: BuildPhase[] | null;
  timelineError: string | null;
}

export function VehicleBuildWorkspace({
  vehicle,
  otherVehicles,
  mods,
  modSummaries,
  diagnostics,
  diagnosticsError,
  phases,
  timelineError,
}: VehicleBuildWorkspaceProps) {
  const [isAddModOpen, setIsAddModOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<ModStatus>("Wishlist");
  const [activeSection, setActiveSection] =
    useState<ActiveBuildSection>("inventory");
  const [isVehicleDetailsOpen, setIsVehicleDetailsOpen] = useState(false);
  const headerElementRef = useRef<HTMLElement | null>(null);
  const bottomControlsRef = useRef<HTMLDivElement | null>(null);
  const vehicleName =
    vehicle.nickname ||
    [vehicle.year, vehicle.make, vehicle.model].filter(Boolean).join(" ") ||
    "Vehicle build";
  const activeDiagnosticCount =
    diagnostics && !diagnosticsError
      ? diagnostics.filter((diagnostic) => diagnostic.status !== "resolved")
          .length
      : 0;
  const closeAddMod = useCallback(() => setIsAddModOpen(false), []);
  const closeVehicleDetails = useCallback(
    () => setIsVehicleDetailsOpen(false),
    [],
  );
  const openVehicleDetails = useCallback(
    () => setIsVehicleDetailsOpen(true),
    [],
  );
  const setHeaderElement = useCallback((element: HTMLElement | null) => {
    headerElementRef.current = element;
  }, []);

  useEffect(() => {
    const scrollElement = document.scrollingElement;
    if (!scrollElement) return;

    let lastScrollTop = scrollElement.scrollTop;
    let idleTimer: ReturnType<typeof setTimeout> | null = null;
    const setHidden = (hidden: boolean) => {
      headerElementRef.current?.classList.toggle(
        "build-header--hidden",
        hidden,
      );
      bottomControlsRef.current?.classList.toggle(
        "open-build__bottom-controls--hidden",
        hidden,
      );
    };
    const handleScroll = () => {
      const scrollTop = scrollElement.scrollTop;
      const scrollDelta = scrollTop - lastScrollTop;

      if (scrollTop <= 0) {
        setHidden(false);
      } else if (scrollDelta > 1) {
        setHidden(true);
      } else if (scrollDelta < -1) {
        setHidden(false);
      }

      lastScrollTop = scrollTop;
      if (idleTimer !== null) clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        setHidden(false);
        idleTimer = null;
      }, 850);
    };

    setHidden(false);
    document.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      document.removeEventListener("scroll", handleScroll);
      if (idleTimer !== null) clearTimeout(idleTimer);
      setHidden(false);
    };
  }, []);

  return (
    <>
    <BuildHeader
      vehicle={vehicle}
      otherVehicles={otherVehicles}
      modSummaries={modSummaries}
      onHeaderElement={setHeaderElement}
    />
    <div className="build-page__container mx-auto px-5 py-6 sm:px-8 sm:py-10">
    <section
      className="build-experience"
      aria-label={`Build experience for ${vehicleName}`}
    >
      <div className="open-build__hero">
        <VehicleMediaStage
          vehicleName={vehicleName}
          photoUrl={vehicle.photoUrl}
          onOpenDetails={openVehicleDetails}
        />
      </div>

      <VehicleProfilePanel
        vehicle={vehicle}
        isOpen={isVehicleDetailsOpen}
        onClose={closeVehicleDetails}
      />

      <BuildSummary mods={mods} />

      <div className="open-build__bottom-controls" ref={bottomControlsRef}>
        <BuildSectionNavigation
          vehicleId={vehicle.id}
          activeSection={activeSection}
          activeDiagnosticCount={activeDiagnosticCount}
          onActiveSectionChange={setActiveSection}
        />
        {!isAddModOpen && (
          <button
            type="button"
            className="open-build__bottom-add"
            onClick={() => setIsAddModOpen(true)}
            aria-label="Add Mod"
          >
            <span aria-hidden="true">+</span>
          </button>
        )}
      </div>

      <section
        id={`build-${vehicle.id}-inventory-panel`}
        className="open-build__tab-panel"
        role="tabpanel"
        aria-labelledby={`build-${vehicle.id}-inventory-tab`}
        tabIndex={0}
        hidden={activeSection !== "inventory"}
      >
        <section
          id="open-build-mod-inventory"
          className="open-build__inventory"
          aria-label="Mod Inventory"
        >
          <ModList
            mods={mods}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
          />
        </section>
      </section>

      <section
        id={`build-${vehicle.id}-diagnostics-panel`}
        className="open-build__tab-panel"
        role="tabpanel"
        aria-labelledby={`build-${vehicle.id}-diagnostics-tab`}
        tabIndex={0}
        hidden={activeSection !== "diagnostics"}
      >
        <VehicleDiagnosticTracker
          vehicleId={vehicle.id}
          diagnostics={diagnostics}
          loadError={diagnosticsError}
        />
      </section>

      <section
        id={`build-${vehicle.id}-timeline-panel`}
        className="open-build__tab-panel"
        role="tabpanel"
        aria-labelledby={`build-${vehicle.id}-timeline-tab`}
        tabIndex={0}
        hidden={activeSection !== "timeline"}
      >
        <BuildTimeline
          vehicleId={vehicle.id}
          phases={phases}
          mods={mods}
          loadError={timelineError}
          onOpenInventory={() => setActiveSection("inventory")}
        />
      </section>

      {isAddModOpen && (
        <AddModDialog
          vehicleId={vehicle.id}
          onClose={closeAddMod}
        />
      )}
    </section>
    </div>
    </>
  );
}
