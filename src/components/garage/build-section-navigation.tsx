"use client";

import type { KeyboardEvent } from "react";

export type ActiveBuildSection = "inventory" | "diagnostics" | "timeline";

interface BuildSectionNavigationProps {
  vehicleId: string;
  activeSection: ActiveBuildSection;
  activeDiagnosticCount: number;
  onActiveSectionChange: (section: ActiveBuildSection) => void;
}

const sections: readonly {
  id: ActiveBuildSection;
  label: string;
}[] = [
  { id: "inventory", label: "Mod Inventory" },
  { id: "diagnostics", label: "OBD-II" },
  { id: "timeline", label: "Build Timeline" },
];

const sectionIds: readonly ActiveBuildSection[] = [
  "inventory",
  "diagnostics",
  "timeline",
];

export function BuildSectionNavigation({
  vehicleId,
  activeSection,
  activeDiagnosticCount,
  onActiveSectionChange,
}: BuildSectionNavigationProps) {
  function handleKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    current: ActiveBuildSection,
  ) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
      return;
    }

    event.preventDefault();
    const currentIndex = sectionIds.indexOf(current);
    const nextIndex =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? sectionIds.length - 1
          : (currentIndex +
              (event.key === "ArrowRight" ? 1 : sectionIds.length - 1)) %
            sectionIds.length;
    const next = sectionIds[nextIndex];
    onActiveSectionChange(next);
    document.getElementById(`build-${vehicleId}-${next}-tab`)?.focus();
  }

  return (
    <div
      className="open-build__navigation"
      role="tablist"
      aria-label="Open Build sections"
    >
      {sections.map((section) => (
        <button
          key={section.id}
          type="button"
          id={`build-${vehicleId}-${section.id}-tab`}
          className="open-build__nav-item"
          role="tab"
          aria-selected={activeSection === section.id}
          aria-controls={`build-${vehicleId}-${section.id}-panel`}
          aria-label={
            section.id === "diagnostics" && activeDiagnosticCount > 0
              ? `${section.label}, ${activeDiagnosticCount} active diagnostic codes`
              : undefined
          }
          tabIndex={activeSection === section.id ? 0 : -1}
          onClick={() => onActiveSectionChange(section.id)}
          onKeyDown={(event) => handleKeyDown(event, section.id)}
        >
          {section.label}
          {section.id === "diagnostics" && activeDiagnosticCount > 0 && (
            <span className="open-build__nav-badge" aria-hidden="true">
              {activeDiagnosticCount}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
