"use client";

import { useState } from "react";
import { UnifiedAddStart } from "@/components/mods/unified-add-start";
import { UnifiedAddEntry } from "@/components/mods/unified-add-entry";
import type { UnifiedModDraft } from "@/types/unified-add";

interface AddModDialogProps {
  vehicleId: string;
  onClose: () => void;
}

type UnifiedStep = "start" | "entry";

function createDraft(): UnifiedModDraft {
  return {
    id: crypto.randomUUID(),
    partName: "",
    brand: "",
    system: "Maintenance Parts",
    systemOverridden: false,
    status: "Installed",
    price: "",
    purchaseUrl: "",
    installDate: "",
    notes: "",
  };
}

export function AddModDialog({
  vehicleId: _vehicleId,
  onClose,
}: AddModDialogProps) {
  const [step, setStep] = useState<UnifiedStep>("start");
  const [quantity, setQuantity] = useState(1);
  const [drafts, setDrafts] = useState<UnifiedModDraft[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  function startQuickAdd() {
    setDrafts(
      Array.from(
        { length: quantity },
        () => createDraft(),
      ),
    );

    setActiveIndex(0);
    setStep("entry");
  }

  function updateActiveDraft(nextDraft: UnifiedModDraft) {
    setDrafts((current) =>
      current.map((draft, index) =>
        index === activeIndex ? nextDraft : draft,
      ),
    );
  }

  function goPrevious() {
    if (activeIndex === 0) {
      setStep("start");
      return;
    }

    setActiveIndex((current) => current - 1);
  }

  function goNext() {
    if (activeIndex >= drafts.length - 1) {
      return;
    }

    setActiveIndex((current) => current + 1);
  }

  const eyebrow =
    step === "start"
      ? "Unified Add Flow • Step 1 of 3"
      : "Unified Add Flow • Step 2 of 3";

  return (
    <div className="add-mod__backdrop">
      <section
        id="add-mod-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-mod-heading"
        className="add-mod__sheet unified-add__sheet"
      >
        <header className="add-mod__header unified-add__header">
          <div>
            <p className="technical-label text-accent">
              {eyebrow}
            </p>

            <h2
              id="add-mod-heading"
              className="add-mod__title unified-add__title"
            >
              Add Modification to Build
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Add Modification"
            className="add-mod__close"
          >
            <span aria-hidden="true">×</span>
          </button>
        </header>

        {step === "start" && (
          <UnifiedAddStart
            quantity={quantity}
            onQuantityChange={setQuantity}
            onStart={startQuickAdd}
          />
        )}

        {step === "entry" && drafts[activeIndex] && (
          <UnifiedAddEntry
            draft={drafts[activeIndex]}
            index={activeIndex}
            total={drafts.length}
            onChange={updateActiveDraft}
            onPrevious={goPrevious}
            onNext={goNext}
          />
        )}
      </section>
    </div>
  );
}