"use client";

import { useActionState, useState, type ReactNode } from "react";
import { createBuildPhase } from "@/actions/build-timeline";
import { SheetDialog } from "@/components/ui/sheet-dialog";
import {
  BUILD_PHASE_STATUSES,
  type BuildPhaseActionResponse,
  type BuildPhaseStatus,
} from "@/types/build-timeline";

interface CreateBuildPhaseFormProps {
  vehicleId: string;
  children: (openDialog: () => void) => ReactNode;
}

const suggestedPhaseNames = [
  "Performance",
  "Interior",
  "Exterior",
  "Maintenance",
];

function phaseStatusLabel(status: BuildPhaseStatus): string {
  if (status === "in_progress") {
    return "In Progress";
  }
  return status[0].toUpperCase() + status.slice(1);
}

export function CreateBuildPhaseForm({
  vehicleId,
  children,
}: CreateBuildPhaseFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [phaseName, setPhaseName] = useState("");
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [state, formAction, isPending] = useActionState(
    async (
      previousState: BuildPhaseActionResponse | undefined,
      formData: FormData,
    ) => {
      const result = await createBuildPhase(previousState, formData);
      if (result.success) {
        setPhaseName("");
        setHasSubmitted(false);
        setIsOpen(false);
      }
      return result;
    },
    undefined,
  );

  function closeDialog() {
    setPhaseName("");
    setIsOpen(false);
    setHasSubmitted(false);
  }

  return (
    <>
      {children(() => {
        setHasSubmitted(false);
        setIsOpen(true);
      })}
      {isOpen && (
        <SheetDialog
          eyebrow="BUILD TIMELINE / NEW MILESTONE"
          title="New Build Phase"
          onClose={closeDialog}
        >
          <form
            action={formAction}
            className="build-timeline__phase-form build-timeline__phase-form--modal"
            onSubmit={() => setHasSubmitted(true)}
          >
            <input type="hidden" name="vehicleId" value={vehicleId} />
            <div className="build-phase-form__step">
              <span>PHASE DETAILS</span>
              <span>1 / 1</span>
              <progress max={1} value={1} aria-label="Phase details, step 1 of 1" />
            </div>
            <label>
              <span>
                PHASE NAME <strong aria-hidden="true">*</strong>
              </span>
              <input
                name="name"
                type="text"
                required
                maxLength={100}
                placeholder="Name this phase"
                value={phaseName}
                onChange={(event) => setPhaseName(event.currentTarget.value)}
              />
            </label>
            <div className="build-phase-form__suggestions" aria-label="Suggested phase names">
              {suggestedPhaseNames.map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={phaseName === name}
                  onClick={() => setPhaseName(name)}
                >
                  {name}
                </button>
              ))}
            </div>
            <label>
              <span>
                DESCRIPTION{" "}
                <span className="build-timeline__optional">(OPTIONAL)</span>
              </span>
              <textarea
                name="description"
                rows={3}
                maxLength={1500}
                placeholder="Notes, install goals, or shop reminders..."
              />
            </label>
            <label>
              <span>
                TARGET COMPLETION{" "}
                <span className="build-timeline__optional">(OPTIONAL)</span>
              </span>
              <input name="targetCompletionDate" type="date" />
            </label>
            <label>
              <span>PHASE STATUS</span>
              <select name="status" defaultValue="planned">
                {BUILD_PHASE_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {phaseStatusLabel(status)}
                  </option>
                ))}
              </select>
            </label>
            {hasSubmitted && state && !state.success && (
              <p role="alert" className="build-timeline__error">
                {state.error}
              </p>
            )}
            <div className="build-phase-form__actions">
              <button
                type="button"
                className="button-secondary"
                onClick={closeDialog}
                disabled={isPending}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="button-primary"
                disabled={isPending}
              >
                {isPending ? "Creating..." : "Create Phase"}
              </button>
            </div>
          </form>
        </SheetDialog>
      )}
    </>
  );
}
