"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { unassignModificationFromPhase } from "@/actions/build-timeline";
import { updateModStatus } from "@/actions/mods";
import type { BuildPhase } from "@/types/build-timeline";
import { MOD_STATUSES, type Mod, type ModStatus } from "@/types/database";
import { EditModSheet } from "@/components/mods/edit-mod-sheet";

interface PhaseModificationItemProps {
  vehicleId: string;
  phase: BuildPhase;
  mod: Mod;
  onOpenInventory: () => void;
}

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function PhaseModificationItem({
  vehicleId,
  phase,
  mod,
  onOpenInventory,
}: PhaseModificationItemProps) {
  const [isRemoving, setIsRemoving] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [status, setStatus] = useState<ModStatus>(mod.status);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const router = useRouter();

  async function handleStatusChange(nextStatus: string) {
    const selectedStatus = MOD_STATUSES.find(
      (candidate) => candidate === nextStatus,
    );
    if (!selectedStatus || selectedStatus === status) {
      return;
    }

    setStatus(selectedStatus);
    setIsUpdatingStatus(true);
    setErrorMessage(null);
    try {
      const result = await updateModStatus(mod.id, selectedStatus);
      if (!result.success) {
        setStatus(mod.status);
        setErrorMessage(result.error);
        return;
      }
      setStatus(result.data.status);
      router.refresh();
    } catch (error) {
      console.error("Modification status request failed.", error);
      setStatus(mod.status);
      setErrorMessage("Could not update this status. Please try again.");
    } finally {
      setIsUpdatingStatus(false);
    }
  }

  async function handleRemove() {
    setIsRemoving(true);
    setErrorMessage(null);
    try {
      const result = await unassignModificationFromPhase(
        vehicleId,
        mod.id,
        phase.id,
      );
      if (!result.success) {
        setErrorMessage(result.error);
        return;
      }
      router.refresh();
    } catch (error) {
      console.error("Modification unassignment request failed.", error);
      setErrorMessage("Could not unassign this modification. Please try again.");
    } finally {
      setIsRemoving(false);
    }
  }

  return (
    <li
      className="build-timeline__mod"
      data-status={status}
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
      {mod.photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className="build-timeline__mod-image"
          src={mod.photoUrl}
          alt={`Photo for ${mod.part_name}`}
        />
      ) : (
        <span
          className="build-timeline__mod-marker"
          data-status={mod.status}
          aria-hidden="true"
        >
          {mod.status === "Installed" ? "✓" : mod.category.slice(0, 1)}
        </span>
      )}
      <div className="build-timeline__mod-info">
        <div className="build-timeline__mod-name-price">
          <strong>{mod.part_name}</strong>
          <strong className="build-timeline__mod-price">
            {currencyFormatter.format(mod.cost)}
          </strong>
        </div>
        <span>{[mod.brand, mod.category].filter(Boolean).join(" · ")}</span>
        <span className="build-timeline__mod-status" data-status={status}>
          {status}
        </span>
      </div>
      <div className="build-timeline__mod-actions">
        <label>
          <span className="sr-only">Status for {mod.part_name}</span>
          <select
            value={status}
            disabled={isUpdatingStatus || isRemoving}
            data-status={status}
            onChange={(event) =>
              void handleStatusChange(event.currentTarget.value)
            }
          >
            {MOD_STATUSES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="build-timeline__inventory-link"
          onClick={onOpenInventory}
        >
          Open Mod Inventory
        </button>
        <button
          type="button"
          className="build-timeline__unassign"
          onClick={() => void handleRemove()}
          disabled={isRemoving || isUpdatingStatus}
          aria-label={`Unassign ${mod.part_name} from ${phase.name}`}
        >
          {isRemoving ? "Removing..." : "Unassign"}
        </button>
      </div>
      {isEditing && (
        <EditModSheet mod={mod} onClose={() => setIsEditing(false)} />
      )}
      {errorMessage && (
        <p role="alert" className="build-timeline__error">
          {errorMessage}
        </p>
      )}
    </li>
  );
}
