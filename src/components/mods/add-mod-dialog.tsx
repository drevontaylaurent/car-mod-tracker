"use client";

import { useState } from "react";
import { UnifiedAddStart } from "@/components/mods/unified-add-start";

interface AddModDialogProps {
  vehicleId: string;
  onClose: () => void;
}

export function AddModDialog({
  vehicleId: _vehicleId,
  onClose,
}: AddModDialogProps) {
  const [quantity, setQuantity] = useState(1);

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
              Unified Add Flow • Step 1 of 3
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

        <UnifiedAddStart
          quantity={quantity}
          onQuantityChange={setQuantity}
        />
      </section>
    </div>
  );
}