"use client";

import { useCallback, useState } from "react";
import { EditVehicleModal } from "@/components/garage/edit-vehicle-modal";
import type { VehicleWithMedia } from "@/types/vehicle-media";

interface GarageSpecsControlProps {
  vehicle?: VehicleWithMedia;
}

export function GarageSpecsControl({ vehicle }: GarageSpecsControlProps) {
  const [panel, setPanel] = useState<"closed" | "edit">("closed");
  const closePanel = useCallback(() => setPanel("closed"), []);

  return (
    <>
      <button
        type="button"
        className="garage-home-header__specs"
        aria-haspopup={vehicle ? "dialog" : undefined}
        disabled={!vehicle}
        onClick={() => setPanel("edit")}
      >
        Edit Vehicle
      </button>
      {vehicle && panel === "edit" && (
        <EditVehicleModal
          vehicle={vehicle}
          allowDelete
          onClose={closePanel}
        />
      )}
    </>
  );
}
