"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  deleteBuildPhase,
  reorderBuildPhases,
} from "@/actions/build-timeline";
import { EditBuildPhaseForm } from "@/components/timeline/edit-build-phase-form";
import { ActionMenu } from "@/components/ui/action-menu";
import type { BuildPhase } from "@/types/build-timeline";

interface BuildPhaseManagementProps {
  vehicleId: string;
  phase: BuildPhase;
  phaseIds: string[];
}

export function BuildPhaseManagement({
  vehicleId,
  phase,
  phaseIds,
}: BuildPhaseManagementProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isReordering, setIsReordering] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const router = useRouter();
  const phaseIndex = phaseIds.indexOf(phase.id);

  async function handleMove(direction: -1 | 1) {
    const targetIndex = phaseIndex + direction;
    if (phaseIndex < 0 || targetIndex < 0 || targetIndex >= phaseIds.length) {
      return;
    }

    const nextOrder = [...phaseIds];
    [nextOrder[phaseIndex], nextOrder[targetIndex]] = [
      nextOrder[targetIndex],
      nextOrder[phaseIndex],
    ];
    setIsReordering(true);
    setErrorMessage(null);
    try {
      const result = await reorderBuildPhases(vehicleId, nextOrder);
      if (!result.success) {
        setErrorMessage(result.error);
        return;
      }
      router.refresh();
    } catch (error) {
      console.error("Build phase reordering request failed.", error);
      setErrorMessage("Could not reorder this phase. Please try again.");
    } finally {
      setIsReordering(false);
    }
  }

  async function handleDelete() {
    if (
      !window.confirm(
        `Delete "${phase.name}"? Its modifications will stay in your inventory and become unassigned.`,
      )
    ) {
      return;
    }

    setIsDeleting(true);
    setErrorMessage(null);
    try {
      const result = await deleteBuildPhase(vehicleId, phase.id);
      if (!result.success) {
        setErrorMessage(result.error);
        return;
      }
      router.refresh();
    } catch (error) {
      console.error("Build phase deletion request failed.", error);
      setErrorMessage("Could not delete this phase. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className="build-timeline__edit-phase"
        onClick={() => setIsEditing(true)}
        disabled={isDeleting || isReordering}
      >
        Edit
      </button>
      <ActionMenu
        label={`More actions for phase ${phase.name}`}
        disabled={isDeleting || isReordering}
        items={[
          ...(phaseIndex > 0
            ? [
                {
                  key: "move-up",
                  label: "Move Phase Up",
                  onSelect: () => void handleMove(-1),
                },
              ]
            : []),
          ...(phaseIndex < phaseIds.length - 1
            ? [
                {
                  key: "move-down",
                  label: "Move Phase Down",
                  onSelect: () => void handleMove(1),
                },
              ]
            : []),
          {
            key: "delete",
            label: "Delete Phase",
            destructive: true,
            onSelect: () => void handleDelete(),
          },
        ]}
      />
      {errorMessage && (
        <p role="alert" className="build-timeline__error">
          {errorMessage}
        </p>
      )}
      {isEditing && (
        <EditBuildPhaseForm
          vehicleId={vehicleId}
          phase={phase}
          onClose={() => setIsEditing(false)}
        />
      )}
    </>
  );
}