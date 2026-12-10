"use client";

import { useState } from "react";
import { CreateDiagnosticForm } from "@/components/diagnostics/create-diagnostic-form";

interface DiagnosticTrackerHeaderProps {
  vehicleId: string;
  canAdd: boolean;
}

export function DiagnosticTrackerHeader({
  vehicleId,
  canAdd,
}: DiagnosticTrackerHeaderProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);

  return (
    <>
      {canAdd && (
        <button
          type="button"
          className="open-build__diagnostic-add"
          aria-expanded={isFormOpen}
          aria-controls="diagnostic-create-form"
          onClick={() => setIsFormOpen((open) => !open)}
        >
          {isFormOpen ? "Close" : "+ Code"}
        </button>
      )}
      {canAdd && isFormOpen && (
        <div
          id="diagnostic-create-form"
          className="open-build__diagnostic-create-form"
        >
          <CreateDiagnosticForm vehicleId={vehicleId} />
        </div>
      )}
    </>
  );
}
