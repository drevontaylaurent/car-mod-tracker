"use client";

import type { ReactNode } from "react";
import { VehicleVisual } from "@/components/garage/vehicle-visual";

interface VehicleMediaStageProps {
  vehicleName: string;
  photoUrl: string | null;
  visual?: ReactNode;
  children?: ReactNode;
  onOpenSpecs?: () => void;
}

export function VehicleMediaStage({
  vehicleName,
  photoUrl,
  visual,
  children,
  onOpenSpecs,
}: VehicleMediaStageProps) {
  return (
    <figure
      className="open-build__visual"
      aria-label={`Vehicle visual for ${vehicleName}`}
    >
      <div
        className="open-build__visual-frame"
        data-vehicle-media-stage
        onClick={(event) => {
          if (
            event.target instanceof Element &&
            event.target.closest(".open-build__profile, [role='dialog']")
          ) {
            return;
          }
          if (onOpenSpecs) {
            onOpenSpecs();
          }
          event.currentTarget
            .querySelector<HTMLButtonElement>(".open-build__specs-trigger")
            ?.click();
        }}
      >
        {visual ?? (
          <VehicleVisual
            vehicleName={vehicleName}
            photoUrl={photoUrl}
            variant="build"
          />
        )}
        {children}
      </div>
      {!photoUrl && (
        <figcaption className="open-build__visual-caption">
          Representative visual
        </figcaption>
      )}
    </figure>
  );
}
