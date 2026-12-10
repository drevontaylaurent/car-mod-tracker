"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { GarageModSummary } from "@/types/garage";
import type { VehicleWithMedia } from "@/types/vehicle-media";
import { VehicleSwitcherSheet } from "@/components/garage/vehicle-switcher-sheet";

interface BuildHeaderProps {
  vehicle?: VehicleWithMedia;
  otherVehicles?: VehicleWithMedia[];
  modSummaries?: GarageModSummary[];
  onHeaderElement?: (element: HTMLElement | null) => void;
}

export function BuildHeader({
  vehicle,
  otherVehicles = [],
  modSummaries = [],
  onHeaderElement,
}: BuildHeaderProps) {
  const router = useRouter();
  const [isSwitcherOpen, setIsSwitcherOpen] = useState(false);
  const allVehicles = vehicle
    ? [vehicle, ...otherVehicles.filter((v) => v.id !== vehicle.id)]
    : otherVehicles;
  const vehicleLabel = vehicle?.nickname || [vehicle?.year, vehicle?.make, vehicle?.model].filter(Boolean).join(" ") || "Vehicle";

  const handleAddVehicle = () => {
    setIsSwitcherOpen(false);
    router.push("/garage?addVehicle=1");
  };

  return (
    <>
      <header ref={onHeaderElement} className="build-header">
        <div className="build-header__inner">
          <Link
            href="/garage"
            className="build-header__garage-button"
            aria-label="Back to Garage"
          >
            <span aria-hidden="true">‹</span>
            <span className="build-header__garage-label">Garage</span>
          </Link>

          {vehicle && (
            <button
              type="button"
              className="build-header__vehicle-switcher"
              onClick={() => setIsSwitcherOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={isSwitcherOpen}
            >
              <span className="build-header__vehicle-name">{vehicleLabel}</span>
              <span
                className="build-header__switcher-indicator"
                aria-hidden="true"
              >
                ▾
              </span>
            </button>
          )}
        </div>
      </header>

      {isSwitcherOpen && vehicle && (
        <VehicleSwitcherSheet
          vehicles={allVehicles}
          currentVehicleId={vehicle.id}
          modSummaries={modSummaries}
          onClose={() => setIsSwitcherOpen(false)}
          onAddVehicle={handleAddVehicle}
        />
      )}
    </>
  );
}
