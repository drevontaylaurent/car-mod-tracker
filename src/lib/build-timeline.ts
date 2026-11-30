import type { BuildPhase } from "@/types/build-timeline";
import type { Mod } from "@/types/database";

export interface BuildPhaseMetrics {
  installedModCount: number;
  totalModCount: number;
  progressPercent: number;
  trackedCost: number;
  installedInvestment: number;
  orderedInvestment: number;
  plannedInvestment: number;
}

export interface BuildTimelineMetrics {
  completedPhaseCount: number;
  totalPhaseCount: number;
  installedModCount: number;
  totalModCount: number;
  overallProgressPercent: number;
  trackedPhaseCost: number;
  installedInvestment: number;
  orderedInvestment: number;
  plannedInvestment: number;
}

function getPhaseMods(
  phase: BuildPhase,
  mods: readonly Mod[],
): Mod[] {
  const seen = new Set<string>();
  return mods.filter((mod) => {
    if (mod.phase_id !== phase.id || seen.has(mod.id)) {
      return false;
    }
    seen.add(mod.id);
    return true;
  });
}

function getModCost(mod: Mod): number {
  return Number.isFinite(mod.cost) ? mod.cost : 0;
}

export function getBuildPhaseMetrics(
  phase: BuildPhase,
  mods: readonly Mod[],
): BuildPhaseMetrics {
  const phaseMods = getPhaseMods(phase, mods);
  const installedModCount = phaseMods.filter(
    (mod) => mod.status === "Installed",
  ).length;

  return {
    installedModCount,
    totalModCount: phaseMods.length,
    progressPercent:
      phaseMods.length === 0
        ? 0
        : Math.round((installedModCount / phaseMods.length) * 100),
    trackedCost: phaseMods.reduce((total, mod) => total + getModCost(mod), 0),
    installedInvestment: phaseMods.reduce(
      (total, mod) =>
        total + (mod.status === "Installed" ? getModCost(mod) : 0),
      0,
    ),
    orderedInvestment: phaseMods.reduce(
      (total, mod) => total + (mod.status === "Ordered" ? getModCost(mod) : 0),
      0,
    ),
    plannedInvestment: phaseMods.reduce(
      (total, mod) =>
        total + (mod.status === "Wishlist" ? getModCost(mod) : 0),
      0,
    ),
  };
}

export function getBuildTimelineMetrics(
  phases: readonly BuildPhase[],
  mods: readonly Mod[],
): BuildTimelineMetrics {
  const completedPhaseCount = phases.filter(
    (phase) => phase.status === "completed",
  ).length;
  const phaseIds = new Set(phases.map((phase) => phase.id));
  const seen = new Set<string>();
  const assignedMods = mods.filter((mod) => {
    if (!mod.phase_id || !phaseIds.has(mod.phase_id) || seen.has(mod.id)) {
      return false;
    }
    seen.add(mod.id);
    return true;
  });
  const installedModCount = assignedMods.filter(
    (mod) => mod.status === "Installed",
  ).length;
  const trackedPhaseCost = assignedMods.reduce(
    (total, mod) => total + getModCost(mod),
    0,
  );

  return {
    completedPhaseCount,
    totalPhaseCount: phases.length,
    installedModCount,
    totalModCount: assignedMods.length,
    overallProgressPercent:
      assignedMods.length === 0
        ? 0
        : Math.round((installedModCount / assignedMods.length) * 100),
    trackedPhaseCost,
    installedInvestment: assignedMods.reduce(
      (total, mod) =>
        total + (mod.status === "Installed" ? getModCost(mod) : 0),
      0,
    ),
    orderedInvestment: assignedMods.reduce(
      (total, mod) =>
        total + (mod.status === "Ordered" ? getModCost(mod) : 0),
      0,
    ),
    plannedInvestment: assignedMods.reduce(
      (total, mod) =>
        total + (mod.status === "Wishlist" ? getModCost(mod) : 0),
      0,
    ),
  };
}
