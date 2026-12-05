"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { updateBuildPhase, updateBuildPhaseStatus } from "@/actions/build-timeline";
import { BUILD_PHASE_STATUSES, type BuildPhaseStatus } from "@/types/build-timeline";
import { SheetDialog } from "@/components/ui/sheet-dialog";
import type { BuildPhase } from "@/types/build-timeline";

interface EditBuildPhaseFormProps {
  vehicleId: string;
  phase: BuildPhase;
  onClose: () => void;
}

export function EditBuildPhaseForm({
  vehicleId,
  phase,
  onClose,
}: EditBuildPhaseFormProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [status, setStatus] = useState<BuildPhaseStatus>(phase.status);
  const router = useRouter();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = formData.get("name");
    const description = formData.get("description");
    const targetCompletionDate = formData.get("targetCompletionDate");
    if (
      typeof name !== "string" ||
      typeof description !== "string" ||
      typeof targetCompletionDate !== "string"
    ) {
      setErrorMessage("Enter valid phase details.");
      return;
    }

    setIsSaving(true);
    setErrorMessage(null);
    try {
      const result = await updateBuildPhase({
        vehicleId,
        phaseId: phase.id,
        name,
        description: description || null,
        targetCompletionDate: targetCompletionDate || null,
      });
      if (!result.success) {
        setErrorMessage(result.error);
        return;
      }
      if (status !== phase.status) {
        const statusResult = await updateBuildPhaseStatus(vehicleId, phase.id, status);
        if (!statusResult.success) {
          setErrorMessage(statusResult.error);
          return;
        }
      }
      router.refresh();
      onClose();
    } catch (error) {
      console.error("Build phase detail update request failed.", error);
      setErrorMessage("Could not save phase details. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <SheetDialog eyebrow="BUILD TIMELINE" title="Edit Build Phase" onClose={onClose}>
      <form className="build-timeline__phase-form edit-sheet__form" onSubmit={handleSubmit}>
        <label>
          <span>PHASE NAME</span>
          <input
            name="name"
            type="text"
            required
            maxLength={100}
            defaultValue={phase.name}
          />
        </label>
        <label>
          <span>DESCRIPTION <span className="build-timeline__optional">(OPTIONAL)</span></span>
          <textarea
            name="description"
            rows={2}
            maxLength={1500}
            defaultValue={phase.description ?? ""}
          />
        </label>
        <label>
          <span>PHASE STATE</span>
          <select
            name="status"
            value={status}
            onChange={(event) => setStatus(event.currentTarget.value as BuildPhaseStatus)}
            className="field-control"
          >
            {BUILD_PHASE_STATUSES.map((option) => (
              <option key={option} value={option}>
                {option === "in_progress" ? "In Progress" : option[0].toUpperCase() + option.slice(1)}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>TARGET COMPLETION <span className="build-timeline__optional">(OPTIONAL)</span></span>
          <input
            name="targetCompletionDate"
            type="date"
            defaultValue={phase.target_completion_date ?? ""}
          />
        </label>
        {errorMessage && (
          <p role="alert" className="build-timeline__error">
            {errorMessage}
          </p>
        )}
        <div className="add-mod__actions">
          <button type="button" className="button-secondary" onClick={onClose} disabled={isSaving}>
            Cancel
          </button>
          <button type="submit" className="button-primary" disabled={isSaving}>
            {isSaving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </SheetDialog>
  );
}
