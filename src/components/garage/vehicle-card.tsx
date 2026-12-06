"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { deleteVehicle } from "@/actions/vehicles";
import { EditVehicleModal } from "@/components/garage/edit-vehicle-modal";
import { VehicleVisual } from "@/components/garage/vehicle-visual";
import type { GarageModSummary } from "@/types/garage";
import type { VehicleWithMedia } from "@/types/vehicle-media";

interface VehicleCardProps {
  vehicle: VehicleWithMedia;
  summary?: GarageModSummary;
  summaryError?: string;
  isActive: boolean;
  onSelect: () => void;
  onBeforeDelete?: () => void;
}

export function VehicleCard({
  vehicle,
  summary,
  summaryError,
  isActive,
  onSelect,
  onBeforeDelete,
}: VehicleCardProps) {
  const [state, formAction, isPending] = useActionState(deleteVehicle, undefined);
  const [isEditing, setIsEditing] = useState(false);
  const title =
    vehicle.nickname ||
    [vehicle.year, vehicle.make, vehicle.model].filter(Boolean).join(" ") ||
    "Vehicle profile";
  const installedCount = summary?.installedCount ?? 0;
  const totalModCount = summary?.totalModCount ?? 0;
  const buildProgress = summaryError
    ? null
    : totalModCount === 0
      ? 0
      : Math.round((installedCount / totalModCount) * 100);

  return (
    <>
      <article className="garage-vehicle-chip" data-active={isActive}>
        <button
          type="button"
          className="garage-vehicle-chip__select"
          aria-label={`Select ${title}`}
          aria-pressed={isActive}
          onClick={onSelect}
        >
          <span className="garage-vehicle-chip__thumbnail" aria-hidden="true">
            <VehicleVisual vehicleName={title} photoUrl={vehicle.photoUrl} />
          </span>
        </button>
        <span className="garage-vehicle-chip__details">
          <Link
            href={`/garage/${vehicle.id}`}
            className="garage-vehicle-chip__name"
            aria-label={`Open Build for ${title}`}
            title="Open Build"
          >
            {title}
          </Link>
          <span className="garage-vehicle-chip__progress">
            {buildProgress === null ? "Unavailable" : `${buildProgress}%`}
          </span>
        </span>
        {isActive && (
          <details className="vehicle-hub-card__manage">
            <summary aria-label={`Manage ${title}`}>
              <span aria-hidden="true">•••</span>
            </summary>
            <div className="vehicle-hub-card__manage-menu">
              <button type="button" onClick={() => setIsEditing(true)}>
                Edit Vehicle
              </button>
              <form action={formAction} onSubmit={onBeforeDelete}>
                <input type="hidden" name="vehicleId" value={vehicle.id} />
                <button type="submit" disabled={isPending}>
                  {isPending ? "Removing..." : "Remove"}
                </button>
              </form>
            </div>
          </details>
        )}
      </article>
      {state && !state.success && (
        <p role="alert" className="state-message" data-tone="error">
          {state.error}
        </p>
      )}
      {isEditing && (
        <EditVehicleModal vehicle={vehicle} onClose={() => setIsEditing(false)} />
      )}
    </>
  );
}
