"use client";

import { useEffect, useRef, useState } from "react";
import { DiagnosticTrackerHeader } from "@/components/diagnostics/diagnostic-tracker-header";
import { DiagnosticRow } from "@/components/diagnostics/diagnostic-row";
import type { VehicleDiagnostic } from "@/types/diagnostics";

type DiagnosticFilter = "critical" | "minor" | "fixed";
const DIAGNOSTIC_FILTERS: readonly DiagnosticFilter[] = [
  "minor",
  "critical",
  "fixed",
];

const FILTER_LABELS: Record<DiagnosticFilter, string> = {
  critical: "Critical",
  minor: "Minor",
  fixed: "Fixed",
};

const EMPTY_MESSAGES: Record<DiagnosticFilter, string> = {
  critical: "No critical codes.",
  minor: "No minor codes.",
  fixed: "No fixed codes.",
};

interface VehicleDiagnosticTrackerProps {
  vehicleId: string;
  diagnostics: VehicleDiagnostic[] | null;
  loadError: string | null;
}

export function VehicleDiagnosticTracker({
  vehicleId,
  diagnostics,
  loadError,
}: VehicleDiagnosticTrackerProps) {
  const [selection, setSelection] = useState<{
    vehicleId: string;
    filter: DiagnosticFilter;
  }>({ vehicleId, filter: "minor" });
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const controlsRef = useRef<HTMLDivElement>(null);
  const filterTriggerRef = useRef<HTMLButtonElement>(null);
  const activeFilter =
    selection.vehicleId === vehicleId ? selection.filter : "minor";

  useEffect(() => {
    if (!isFilterOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !controlsRef.current?.contains(event.target)
      ) {
        setIsFilterOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsFilterOpen(false);
      filterTriggerRef.current?.focus();
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isFilterOpen]);

  const records = diagnostics ?? [];
  const counts = {
    critical: records.filter(
      (diagnostic) =>
        diagnostic.status !== "resolved" && diagnostic.severity === "critical",
    ).length,
    minor: records.filter(
      (diagnostic) =>
        diagnostic.status !== "resolved" && diagnostic.severity === "minor",
    ).length,
    fixed: records.filter((diagnostic) => diagnostic.status === "resolved").length,
  };
  const filteredDiagnostics = records.filter((diagnostic) =>
    activeFilter === "fixed"
      ? diagnostic.status === "resolved"
      : diagnostic.status !== "resolved" &&
        diagnostic.severity === activeFilter,
  );

  return (
    <section
      className="open-build__diagnostics"
      aria-label="OBD-II Diagnostics"
    >
      {loadError || !diagnostics ? (
        <p role="alert" className="open-build__diagnostic-load-error">
          {loadError ??
            "Diagnostic records are unavailable. Refresh the page and try again."}
        </p>
      ) : (
        <>
          <div
            className="open-build__diagnostic-controls"
            ref={controlsRef}
          >
            <div className="open-build__filter-dropdown">
              <button
                ref={filterTriggerRef}
                type="button"
                className="open-build__filter-trigger"
                aria-expanded={isFilterOpen}
                aria-controls="diagnostic-severity-filter-options"
                onClick={() => setIsFilterOpen((open) => !open)}
              >
                <span>
                  {FILTER_LABELS[activeFilter]} ({counts[activeFilter]})
                </span>
                <svg aria-hidden="true" viewBox="0 0 16 16">
                  <path d="m4 6 4 4 4-4" />
                </svg>
              </button>
              {isFilterOpen && (
                <div
                  id="diagnostic-severity-filter-options"
                  className="open-build__filter-menu"
                  role="group"
                  aria-label="Filter diagnostic codes"
                >
                  {DIAGNOSTIC_FILTERS.map((filter) => (
                    <button
                      key={filter}
                      type="button"
                      className="open-build__filter-option"
                      aria-pressed={activeFilter === filter}
                      onClick={() => {
                        setSelection({ vehicleId, filter });
                        setIsFilterOpen(false);
                        filterTriggerRef.current?.focus();
                      }}
                    >
                      <span>{FILTER_LABELS[filter]}</span>
                      <span
                        className="open-build__diagnostic-option-count"
                        data-filter={filter}
                      >
                        {counts[filter]}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <DiagnosticTrackerHeader
              vehicleId={vehicleId}
              canAdd={Boolean(diagnostics && !loadError)}
            />
          </div>

          {filteredDiagnostics.length === 0 ? (
            <p role="status" className="open-build__diagnostic-empty">
              {EMPTY_MESSAGES[activeFilter]}
            </p>
          ) : (
            <ul className="open-build__diagnostic-list" aria-label="Vehicle diagnostic records">
              {filteredDiagnostics.map((diagnostic) => (
                <DiagnosticRow
                  key={diagnostic.id}
                  vehicleId={vehicleId}
                  diagnostic={diagnostic}
                />
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
