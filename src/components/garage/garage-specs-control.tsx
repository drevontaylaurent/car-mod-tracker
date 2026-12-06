"use client";

import { useCallback, useState } from "react";
import { EditVehicleModal } from "@/components/garage/edit-vehicle-modal";
import { VehicleSpecsSheet } from "@/components/garage/vehicle-specs-sheet";
import type { VehicleWithMedia } from "@/types/vehicle-media";

interface GarageSpecsControlProps {
  vehicle?: VehicleWithMedia;
}

export function GarageSpecsControl({ vehicle }: GarageSpecsControlProps) {
  const [panel, setPanel] = useState<"closed" | "specs" | "edit">("closed");
  const closePanel = useCallback(() => setPanel("closed"), []);

  return (
    <>
      <button
        type="button"
        className="garage-home-header__specs"
        aria-haspopup={vehicle ? "dialog" : undefined}
        disabled={!vehicle}
        onClick={() => setPanel("specs")}
      >
        Specs &amp; VIN
      </button>
      {vehicle && panel === "specs" && (
        <VehicleSpecsSheet
          vehicle={vehicle}
          onClose={closePanel}
          onEdit={() => setPanel("edit")}
        />
      )}
      {vehicle && panel === "edit" && (
        <EditVehicleModal vehicle={vehicle} onClose={closePanel} />
      )}
    </>
  );
}
