"use client";

import { useState } from "react";
import { AddModForm } from "@/components/mods/add-mod-form";
import { QuickAdd } from "@/components/mods/quick-add";

interface AddModDialogProps {
  vehicleId: string;
  onClose: () => void;
}

export function AddModDialog({ vehicleId, onClose }: AddModDialogProps) {
  const [mode, setMode] = useState<"manual" | "quick">("manual");
  const [busy, setBusy] = useState(false);
  return (
    <div className="add-mod__backdrop">
      <section
        id="add-mod-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-mod-heading"
        className="add-mod__sheet"
      >
        <header className="add-mod__header">
          <div>
            <p className="technical-label text-accent">Vehicle / Actions</p>
            <h2 id="add-mod-heading" className="add-mod__title">
              Add Modification to Build
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close Add Modification form"
            className="add-mod__close"
          >
            <span aria-hidden="true">×</span>
          </button>
        </header>
        <div className="quick-add__modes" aria-label="Add modification mode">
          <button type="button" aria-pressed={mode === "manual"} disabled={busy} onClick={() => setMode("manual")}>
            Manual Add
          </button>
          <button type="button" aria-pressed={mode === "quick"} disabled={busy} onClick={() => setMode("quick")}>
            Smart Quick Add
          </button>
        </div>
        <div hidden={mode !== "manual"}>
          <AddModForm vehicleId={vehicleId} onCancel={onClose} onSuccess={onClose} />
        </div>
        <div hidden={mode !== "quick"}>
          <QuickAdd vehicleId={vehicleId} onSuccess={onClose} onBusyChange={setBusy} />
        </div>
      </section>
    </div>
  );
}
