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

  const isResolved = diagnostic.status === "resolved";

  const pillLabel = isResolved
    ? "Fixed"
    : diagnostic.severity === "critical"
      ? "Critical"
      : "Minor";


  return (
    <>
      <div className="open-build__diagnostic-row-actions">
        <button
          type="button"
          className="open-build__diagnostic-severity"
          data-severity={diagnostic.severity}
          data-status={diagnostic.status}
          aria-label={`Edit diagnostic ${diagnostic.code}`}
          onClick={(event) => {
            event.stopPropagation();
            setIsEditing(true);
          }}
        >
          {pillLabel}
        </button>

      </div>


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