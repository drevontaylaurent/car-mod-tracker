"use client";

import { useState } from "react";
import { DiagnosticEditForm } from "@/components/diagnostics/diagnostic-edit-form";
import type { VehicleDiagnostic } from "@/types/diagnostics";

interface DiagnosticRowControlsProps {
  vehicleId: string;
  diagnostic: VehicleDiagnostic;
}

export function DiagnosticRowControls({
  vehicleId,
  diagnostic,
}: DiagnosticRowControlsProps) {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <>
      <button
        type="button"
        className="open-build__diagnostic-code"
        data-severity={diagnostic.severity}
        data-status={diagnostic.status}
        aria-label={`Edit diagnostic ${diagnostic.code}`}
        onClick={(event) => {
          event.stopPropagation();
          setIsEditing(true);
        }}
      >
        {diagnostic.code}
      </button>
      {isEditing && (
        <DiagnosticEditForm
          vehicleId={vehicleId}
          diagnostic={diagnostic}
          onClose={() => setIsEditing(false)}
        />
      )}
    </>
  );
}