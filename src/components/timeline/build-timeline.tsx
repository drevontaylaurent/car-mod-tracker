"use client";

import { BuildPhaseCard } from "@/components/timeline/build-phase-card";
import {
  BuildTimelineHistory,
  BuildTimelineSummary,
} from "@/components/timeline/build-timeline-summary";
import { CreateBuildPhaseForm } from "@/components/timeline/create-build-phase-form";
import {
  getBuildPhaseMetrics,
  getBuildTimelineMetrics,
} from "@/lib/build-timeline";
import type { BuildPhase } from "@/types/build-timeline";
import type { Mod } from "@/types/database";

interface BuildTimelineProps {
  vehicleId: string;
  phases: BuildPhase[] | null;
  mods: Mod[];
  loadError: string | null;
  onOpenInventory: () => void;
}

export function BuildTimeline({
  vehicleId,
  phases,
  mods,
  loadError,
  onOpenInventory,
}: BuildTimelineProps) {
  const metrics = phases ? getBuildTimelineMetrics(phases, mods) : null;
  const availableMods = mods.filter((mod) => !mod.phase_id);
  const phaseIds = phases?.map((phase) => phase.id) ?? [];

  return (
    <section className="build-timeline">
      {loadError || !phases ? (
        <p role="alert" className="build-timeline__load-error">
          {loadError ??
            "Build Timeline data is unavailable. Refresh the page and try again."}
        </p>
      ) : (
        <CreateBuildPhaseForm vehicleId={vehicleId}>
          {(openAddPhase) =>
            phases.length === 0 ? (
              <div className="build-timeline__empty">
                <p className="technical-label">BUILD TIMELINE</p>
                <h3>No build phases yet.</h3>
                <p>Create your first phase to start organizing your build.</p>
                <button
                  type="button"
                  className="build-timeline__summary-add"
                  onClick={openAddPhase}
                >
                  <span aria-hidden="true">+</span> Add New Phase
                </button>
              </div>
            ) : (
              <>
                {metrics && (
                  <BuildTimelineSummary
                    phases={phases}
                    mods={mods}
                    metrics={metrics}
                    onAddPhase={openAddPhase}
                  />
                )}
                <ol className="build-timeline__phases" aria-label="Build phases">
                  {phases.map((phase) => {
                    const phaseMods = mods.filter(
                      (mod) => mod.phase_id === phase.id,
                    );
                    return (
                      <BuildPhaseCard
                        key={`${phase.id}-${phase.updated_at}`}
                        vehicleId={vehicleId}
                        phase={phase}
                        phaseIds={phaseIds}
                        metrics={getBuildPhaseMetrics(phase, mods)}
                        assignedMods={phaseMods}
                        availableMods={availableMods}
                        onOpenInventory={onOpenInventory}
                      />
                    );
                  })}
                </ol>
                <BuildTimelineHistory mods={mods} />
              </>
            )
          }
        </CreateBuildPhaseForm>
      )}
    </section>
  );
}
