"use client";

import Image from "next/image";
import { VehicleImagePlaceholder } from "@/components/garage/vehicle-image-placeholder";
import type { GarageModSummary } from "@/types/garage";
import type { VehicleWithMedia } from "@/types/vehicle-media";

interface VehicleSwitcherItemProps {
  vehicle: VehicleWithMedia;
  isActive: boolean;
  summary?: GarageModSummary;
  onClick: () => void;
}

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function VehicleSwitcherItem({
  vehicle,
  isActive,
  summary,
  onClick,
}: VehicleSwitcherItemProps) {
  const vehicleSpecs = [vehicle.year, vehicle.make, vehicle.model]
    .filter(Boolean)
    .join(" ");

  const installedCount = summary?.installedCount ?? 0;
  const totalModCount = summary?.totalModCount ?? 0;
  const progress =
    totalModCount === 0 ? 0 : Math.round((installedCount / totalModCount) * 100);

  return (
    <button
      type="button"
      onClick={onClick}
      className={`vehicle-switcher__item ${isActive ? "vehicle-switcher__item--active" : ""}`}
      aria-current={isActive ? "true" : undefined}
    >
      <div className="vehicle-switcher__thumbnail">
        {vehicle.photoUrl ? (
          <Image
            src={vehicle.photoUrl}
            alt={`Photo of ${vehicle.nickname || vehicleSpecs}`}
            fill
            unoptimized
            sizes="80px"
            className="vehicle-switcher__photo"
          />
        ) : (
          <VehicleImagePlaceholder
            vehicleName={vehicle.nickname || vehicleSpecs}
            variant="garage"
            state="empty"
          />
        )}
      </div>

      <div className="vehicle-switcher__content">
        <h3 className="vehicle-switcher__name">{vehicle.nickname}</h3>
        <p className="vehicle-switcher__specs">{vehicleSpecs}</p>

        {summary && (
          <div className="vehicle-switcher__progress">
            <div
              className="vehicle-switcher__progress-bar"
              role="progressbar"
              aria-label="Build progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
            >
              <span style={{ width: `${progress}%` }} />
            </div>
            <span className="vehicle-switcher__progress-text">
              {progress}% • {currencyFormatter.format(summary.installedCost)}
            </span>
          </div>
        )}
      </div>

      {isActive && (
        <div className="vehicle-switcher__indicator" aria-hidden="true">
          ✓
        </div>
      )}
    </button>
  );
}
