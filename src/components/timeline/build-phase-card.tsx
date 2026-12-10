"use client";

import { useState } from "react";
import { getPhaseTitle } from "@/lib/phase-title";
import { AssignModificationControl } from "@/components/timeline/assign-modification-control";
import { EditBuildPhaseForm } from "@/components/timeline/edit-build-phase-form";
import { PhaseModificationItem } from "@/components/timeline/phase-modification-item";
import type { BuildPhase } from "@/types/build-timeline";
import type { Mod } from "@/types/database";
import type { BuildPhaseMetrics } from "@/lib/build-timeline";

interface BuildPhaseCardProps {
  vehicleId: string;
  phase: BuildPhase;
  phaseIds: string[];
  metrics: BuildPhaseMetrics;
  assignedMods: Mod[];
  availableMods: Mod[];
  onOpenInventory: () => void;
}

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function formatTargetDate(value: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00.000Z`));
}

export function BuildPhaseCard({
  vehicleId,
  phase,
  phaseIds,
  metrics,
  assignedMods,
  availableMods,
  onOpenInventory,
}: BuildPhaseCardProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const displayStatus = metrics.totalModCount === 0
    ? "planned"
    : metrics.progressPercent === 100
      ? "completed"
      : metrics.progressPercent > 0
        ? "in_progress"
        : "planned";
  const displayStatusLabel = displayStatus === "completed"
    ? "Completed"
    : displayStatus === "in_progress"
      ? "In Progress"
      : "Planned";
  const bodyId = `phase-body-${phase.id}`;

  return (
    <li
      id={`build-phase-${phase.id}`}
      className="build-timeline__phase"
      data-status={displayStatus}
    >
      <article className="build-timeline__phase-card">
        <header
          className="build-timeline__phase-header"
          role="button"
          tabIndex={0}
          onClick={() => setIsEditing(true)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              setIsEditing(true);
            }
          }}
        >
          <div className="build-timeline__phase-identity">
            <p className="build-timeline__phase-index">
              PHASE {phase.position + 1} / {phaseIds.length}
            </p>
            <h3>
              {getPhaseTitle(phase)}
              {displayStatus === "completed" && " — Completed"}
            </h3>
            <div className="build-timeline__phase-cost">
              <span>Total Cost:</span>
              <strong>{currencyFormatter.format(metrics.trackedCost)}</strong>
            </div>
          </div>
          <div className="build-timeline__phase-header-actions">
            <span className="build-timeline__phase-status" data-status={displayStatus}>
              {displayStatusLabel}
            </span>
            <button
              type="button"
              className="build-timeline__toggle"
              aria-expanded={isExpanded}
              aria-controls={bodyId}
              aria-label={`${isExpanded ? "Collapse" : "Expand"} phase ${phase.position} modifications (${assignedMods.length})`}
              onClick={() => setIsExpanded((open) => !open)}
            >
              <span aria-hidden="true">
                {isExpanded ? "−" : "+"} Mods {assignedMods.length}
              </span>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m6 15 6-6 6 6" />
              </svg>
            </button>
          </div>
        </header>

        {phase.target_completion_date && (
          <p className="build-timeline__phase-target">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M16 3v4M8 3v4M3 10h18" />
            </svg>
            <span>TARGET</span>
            <time dateTime={phase.target_completion_date}>
              {formatTargetDate(phase.target_completion_date)}
            </time>
          </p>
        )}
        <div
          className="build-timeline__phase-progress"
          role="progressbar"
          aria-label={`Phase ${phase.position} modification progress`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={metrics.progressPercent}
        >
          <span style={{ width: `${metrics.progressPercent}%` }} />
        </div>
        <div className="build-timeline__phase-progress-caption">
          <span>{metrics.progressPercent}%</span>
          <span>
            {metrics.installedModCount} / {metrics.totalModCount} installed
          </span>
        </div>

        <div id={bodyId} hidden={!isExpanded}>
          {phase.description && (
            <p className="build-timeline__phase-description">
              {phase.description}
            </p>
          )}
          <div className="build-timeline__assigned-heading">
            <span>ASSIGNED PARTS ({assignedMods.length})</span>
            <span>Tap status to update</span>
          </div>
          <ul className="build-timeline__mod-list">
            {assignedMods.length > 0 ? (
              assignedMods.map((mod) => (
                <PhaseModificationItem
                  key={`${mod.id}-${mod.updated_at}`}
                  vehicleId={vehicleId}
                  phase={phase}
                  mod={mod}
                  onOpenInventory={onOpenInventory}
                />
              ))
            ) : (
              <li className="build-timeline__no-mods">
                No modifications in this phase yet.
              </li>
            )}
          </ul>

          <AssignModificationControl
            vehicleId={vehicleId}
            phaseId={phase.id}
            phaseName={getPhaseTitle(phase)}
            availableMods={availableMods}
          />
        </div>
      </article>
      {isEditing && (
        <EditBuildPhaseForm
          vehicleId={vehicleId}
          phase={phase}
          onClose={() => setIsEditing(false)}
        />
      )}
    </li>
  );
}
