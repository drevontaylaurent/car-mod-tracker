"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  deleteVehicleDiagnostic,
  resolveVehicleDiagnostic,
  updateVehicleDiagnostic,
} from "@/actions/diagnostics";
import { DiagnosticEditForm } from "@/components/diagnostics/diagnostic-edit-form";
import { ActionMenu, type ActionMenuItem } from "@/components/ui/action-menu";
import type { ActionResult } from "@/types/actions";
import type { VehicleDiagnostic } from "@/types/diagnostics";

interface DiagnosticRowControlsProps {
  vehicleId: string;
  diagnostic: VehicleDiagnostic;
}

export function DiagnosticRowControls({
  vehicleId,
  diagnostic,
}: DiagnosticRowControlsProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const router = useRouter();

  const isResolved = diagnostic.status === "resolved";

  const pillLabel = isResolved
    ? "Fixed"
    : diagnostic.severity === "critical"
      ? "Critical"
      : "Minor";

  async function runAction<T>(
    action: () => Promise<ActionResult<T>>,
    failureMessage: string,
  ) {
    setErrorMessage(null);
    setIsUpdating(true);

    try {
      const result = await action();

      if (!result.success) {
        setErrorMessage(result.error);
        return;
      }

      router.refresh();
    } catch (error) {
      console.error("Diagnostic action request failed.", error);
      setErrorMessage(failureMessage);
    } finally {
      setIsUpdating(false);
    }
  }

  function cycleDiagnosticState() {
    if (isResolved) {
      void runAction(
        () =>
          updateVehicleDiagnostic({
            vehicleId,
            diagnosticId: diagnostic.id,
            status: "active",
            severity: "critical",
          }),
        "Could not return this diagnostic to Critical. Please try again.",
      );

      return;
    }

    if (diagnostic.severity === "critical") {
      void runAction(
        () =>
          updateVehicleDiagnostic({
            vehicleId,
            diagnosticId: diagnostic.id,
            severity: "minor",
          }),
        "Could not change this diagnostic to Minor. Please try again.",
      );

      return;
    }

    void runAction(
      () => resolveVehicleDiagnostic(vehicleId, diagnostic.id),
      "Could not mark this diagnostic Fixed. Please try again.",
    );
  }

  function handleDelete() {
    if (!window.confirm(`Delete diagnostic ${diagnostic.code}?`)) {
      return;
    }

    void runAction(
      () => deleteVehicleDiagnostic(vehicleId, diagnostic.id),
      "Could not delete this diagnostic. Please try again.",
    );
  }

  const menuItems: ActionMenuItem[] = [
    {
      key: "edit",
      label: "Edit",
      onSelect: () => setIsEditing(true),
    },
    {
      key: "delete",
      label: "Delete",
      destructive: true,
      onSelect: handleDelete,
    },
  ];

  return (
    <>
      <div className="open-build__diagnostic-row-actions">
        <button
          type="button"
          className="open-build__diagnostic-severity"
          data-severity={diagnostic.severity}
          data-status={diagnostic.status}
          disabled={isUpdating}
          aria-label={`${pillLabel}. Tap to change diagnostic state.`}
          title="Tap to cycle: Critical, Minor, Fixed"
          onClick={cycleDiagnosticState}
        >
          {pillLabel}
        </button>

        <ActionMenu
          label={`More actions for diagnostic ${diagnostic.code}`}
          disabled={isUpdating}
          items={menuItems}
        />
      </div>

      {errorMessage && (
        <p role="alert" className="open-build__diagnostic-error">
          {errorMessage}
        </p>
      )}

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