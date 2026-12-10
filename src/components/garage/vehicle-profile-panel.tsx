"use client";

import { useCallback, useState } from "react";
import { EditVehicleModal } from "@/components/garage/edit-vehicle-modal";
import { VehicleSpecsSheet } from "@/components/garage/vehicle-specs-sheet";
import type { VehicleWithMedia } from "@/types/vehicle-media";

interface VehicleProfilePanelProps {
  vehicle: VehicleWithMedia;
  isOpen: boolean;
  onClose: () => void;
}

export function VehicleProfilePanel({
  vehicle,
  isOpen,
  onClose,
}: VehicleProfilePanelProps) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const closeEdit = useCallback(() => setIsEditOpen(false), []);
  const openEdit = useCallback(() => {
    onClose();
    setIsEditOpen(true);
  }, [onClose]);

  return (
    <>
      {isOpen && (
        <VehicleSpecsSheet
          vehicle={vehicle}
          onClose={onClose}
          onEdit={openEdit}
        />
      )}
      {isEditOpen && (
        <EditVehicleModal vehicle={vehicle} onClose={closeEdit} />
      )}
    </>
  );
}
