"use client";

import { useRouter } from "next/navigation";
import { VehicleSwitcherItem } from "@/components/garage/vehicle-switcher-item";
import type { GarageModSummary } from "@/types/garage";
import type { VehicleWithMedia } from "@/types/vehicle-media";

interface VehicleSwitcherSheetProps {
  vehicles: VehicleWithMedia[];
  currentVehicleId: string;
  modSummaries: GarageModSummary[];
  onClose: () => void;
  onAddVehicle: () => void;
}

export function VehicleSwitcherSheet({
  vehicles,
  currentVehicleId,
  modSummaries,
  onClose,
  onAddVehicle,
}: VehicleSwitcherSheetProps) {
  const router = useRouter();
  const summariesByVehicleId = new Map(
    modSummaries.map((summary) => [summary.vehicleId, summary]),
  );

  const handleSelectVehicle = (vehicleId: string) => {
    router.push(`/garage/${vehicleId}`);
    onClose();
  };

  return (
    <div className="vehicle-switcher-sheet__overlay" onClick={onClose}>
      <div
        className="vehicle-switcher-sheet"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="switcher-heading"
      >
        <header className="vehicle-switcher-sheet__header">
          <h2 id="switcher-heading" className="vehicle-switcher-sheet__title">
            Switch Vehicle
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="vehicle-switcher-sheet__close"
            aria-label="Close vehicle switcher"
          >
            <span aria-hidden="true">✕</span>
          </button>
        </header>

        <div className="vehicle-switcher-sheet__content">
          {vehicles.length > 1 ? (
            <div className="vehicle-switcher__list">
              {vehicles.map((vehicle) => (
                <VehicleSwitcherItem
                  key={vehicle.id}
                  vehicle={vehicle}
                  isActive={vehicle.id === currentVehicleId}
                  summary={summariesByVehicleId.get(vehicle.id)}
                  onClick={() => handleSelectVehicle(vehicle.id)}
                />
              ))}
            </div>
          ) : (
            <div className="vehicle-switcher__empty">
              <p className="technical-label text-text-secondary">
                Single Vehicle Garage
              </p>
              <p className="vehicle-switcher__empty-message">
                Add more vehicles to quickly switch between builds.
              </p>
            </div>
          )}
        </div>

        <div className="vehicle-switcher-sheet__footer">
          <button
            type="button"
            onClick={onAddVehicle}
            className="button-primary vehicle-switcher-sheet__action"
          >
            + Add Vehicle
          </button>
        </div>
      </div>
    </div>
  );
}
