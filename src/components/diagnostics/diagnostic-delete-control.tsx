"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { deleteVehicleDiagnostic } from "@/actions/diagnostics";
import type { VehicleDiagnostic } from "@/types/diagnostics";

interface DiagnosticDeleteControlProps {
  vehicleId: string;
  diagnostic: VehicleDiagnostic;
  disabled: boolean;
  onClose: () => void;
}

export function DiagnosticDeleteControl({
  vehicleId,
  diagnostic,
  disabled,
  onClose,
}: DiagnosticDeleteControlProps) {
  const router = useRouter();
  const [isConfirming, setIsConfirming] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const deleteButtonRef = useRef<HTMLButtonElement>(null);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const wasConfirmingRef = useRef(false);

  useEffect(() => {
    if (isConfirming) {
      cancelButtonRef.current?.focus();
      wasConfirmingRef.current = true;
    } else if (wasConfirmingRef.current) {
      deleteButtonRef.current?.focus();
      wasConfirmingRef.current = false;
    }
  }, [isConfirming]);

  async function handleDelete() {
    setIsDeleting(true);
    setErrorMessage(null);

    try {
      const result = await deleteVehicleDiagnostic(vehicleId, diagnostic.id);
      if (!result.success) {
        setErrorMessage(result.error);
        return;
      }

      router.refresh();
      onClose();
    } catch (error) {
      console.error("Diagnostic deletion request failed.", error);
      setErrorMessage("Could not delete this diagnostic. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
      <button
        ref={deleteButtonRef}
        type="button"
        className="edit-sheet__delete-button add-mod__wide"
        disabled={disabled || isDeleting || isConfirming}
        onClick={() => {
          setErrorMessage(null);
          setIsConfirming(true);
        }}
      >
        Delete Code
      </button>
      {isConfirming && (
        <section
          className="edit-sheet__delete-confirmation add-mod__wide"
          role="alertdialog"
          aria-labelledby="diagnostic-delete-title"
          aria-describedby="diagnostic-delete-description"
        >
          <h3 id="diagnostic-delete-title">Delete {diagnostic.code}?</h3>
          <p id="diagnostic-delete-description">
            This will permanently delete this diagnostic record. This action cannot be undone.
          </p>
          {errorMessage && (
            <p role="alert" className="state-message" data-tone="error">
              {errorMessage}
            </p>
          )}
          <div className="add-mod__actions">
            <button
              ref={cancelButtonRef}
              type="button"
              className="button-secondary"
              disabled={isDeleting}
              onClick={() => {
                setIsConfirming(false);
                setErrorMessage(null);
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              className="edit-sheet__delete-permanent"
              disabled={isDeleting}
              onClick={handleDelete}
            >
              {isDeleting ? "Deleting..." : "Delete Code Permanently"}
            </button>
          </div>
        </section>
      )}
    </>
  );
}
