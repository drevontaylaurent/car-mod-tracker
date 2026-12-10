"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { assignModificationToPhase } from "@/actions/build-timeline";
import { AvailableModificationList } from "@/components/timeline/available-modification-list";
import type { Mod } from "@/types/database";

interface AssignModificationControlProps {
  vehicleId: string;
  phaseId: string;
  phaseName: string;
  availableMods: Mod[];
}

export function AssignModificationControl({
  vehicleId,
  phaseId,
  phaseName,
  availableMods,
}: AssignModificationControlProps) {
  const [search, setSearch] = useState("");
  const [selectedModIds, setSelectedModIds] = useState<string[]>([]);
  const [isAssigning, setIsAssigning] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const router = useRouter();
  const availableModsId = `available-mods-${phaseId}`;
  const filteredMods = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) {
      return availableMods;
    }
    return availableMods.filter((mod) =>
      [mod.part_name, mod.brand, mod.category, mod.status]
        .filter(Boolean)
        .some((value) => value?.toLocaleLowerCase().includes(query)),
    );
  }, [availableMods, search]);

  async function handleAssign() {
    if (selectedModIds.length === 0) {
      return;
    }
    setIsAssigning(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    const failedIds: string[] = [];
    let assignedCount = 0;
    let firstError: string | null = null;

    try {
      for (const modificationId of selectedModIds) {
        try {
          const result = await assignModificationToPhase(
            vehicleId,
            modificationId,
            phaseId,
          );
          if (result.success) {
            assignedCount += 1;
          } else {
            failedIds.push(modificationId);
            firstError ??= result.error;
          }
        } catch (error) {
          console.error("Modification assignment request failed.", error);
          failedIds.push(modificationId);
          firstError ??= "Could not assign every selected mod. Please try again.";
        }
      }
      setSelectedModIds(failedIds);
      if (assignedCount > 0) {
        setSuccessMessage(
          `${assignedCount} modification${assignedCount === 1 ? "" : "s"} added to this phase.`,
        );
        router.refresh();
      }
      if (firstError) {
        setErrorMessage(firstError);
      }
    } finally {
      setIsAssigning(false);
    }
  }

  function toggleSelected(modificationId: string) {
    setSelectedModIds((current) =>
      current.includes(modificationId)
        ? current.filter((id) => id !== modificationId)
        : [...current, modificationId],
    );
    setErrorMessage(null);
    setSuccessMessage(null);
  }

  function closeAssignment() {
    if (isAssigning) {
      return;
    }
    setIsOpen(false);
    setSelectedModIds([]);
    setSearch("");
    setErrorMessage(null);
    setSuccessMessage(null);
  }

  return (
    <div className="build-timeline__assign">
      {availableMods.length > 0 ? (
        <>
          <button
            type="button"
            className="build-timeline__assign-trigger"
            aria-expanded={isOpen}
            aria-controls={isOpen ? availableModsId : undefined}
            onClick={() => setIsOpen((open) => !open)}
          >
            <span>+ Add Mods to Phase</span>
          </button>
          {isOpen && (
            <div
              className="build-timeline__assign-overlay"
              onClick={closeAssignment}
            >
              <section
                id={availableModsId}
                className="build-timeline__assign-panel"
                role="dialog"
                aria-modal="true"
                aria-labelledby={`phase-assignment-heading-${phaseId}`}
                onClick={(event) => event.stopPropagation()}
              >
                <header className="build-timeline__assign-panel-header">
                  <div>
                    <p className="build-timeline__assign-eyebrow">
                      PHASE ASSIGNMENT
                    </p>
                    <h2 id={`phase-assignment-heading-${phaseId}`}>
                      Assign Mods <span aria-hidden="true">•</span> {phaseName}
                    </h2>
                  </div>
                  <button
                    type="button"
                    className="build-timeline__assign-close"
                    aria-label="Close phase assignment"
                    onClick={closeAssignment}
                    disabled={isAssigning}
                  >
                    X
                  </button>
                </header>
                <label className="build-timeline__mod-search">
                  <span className="sr-only">Search Mod Inventory</span>
                  <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.currentTarget.value)}
                    placeholder="Search unassigned inventory..."
                    disabled={isAssigning}
                  />
                </label>
                <AvailableModificationList
                  mods={filteredMods}
                  selectedModIds={selectedModIds}
                  disabled={isAssigning}
                  onToggle={toggleSelected}
                />
                {errorMessage && (
                  <p role="alert" className="build-timeline__error">
                    {errorMessage}
                  </p>
                )}
                {successMessage && (
                  <p role="status" className="build-timeline__success">
                    {successMessage}
                  </p>
                )}
                <footer className="build-timeline__assign-actions">
                  <button
                    type="button"
                    className="button-secondary"
                    onClick={closeAssignment}
                    disabled={isAssigning}
                  >
                    CANCEL
                  </button>
                  <button
                    type="button"
                    className="button-primary"
                    onClick={() => void handleAssign()}
                    disabled={isAssigning || selectedModIds.length === 0}
                  >
                    {isAssigning ? "ADDING MODIFICATIONS..." : "UPDATE PHASE"}
                  </button>
                </footer>
              </section>
            </div>
          )}
        </>
      ) : (
        <p className="build-timeline__no-mods">
          No unassigned modifications. Add parts in Mod Inventory or unassign
          one from another phase.
        </p>
      )}
    </div>
  );
}
