"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createModsBatch } from "@/actions/mods";
import { QuickAddDraft } from "@/components/mods/quick-add-draft";
import { QuickAddQuantity } from "@/components/mods/quick-add-quantity";
import { QuickAddReview } from "@/components/mods/quick-add-review";
import { createQuickModDraft, firstInvalidQuickMod, removeQuickModDraft } from "@/lib/quick-mod";
import type { QuickModDraft } from "@/types/quick-mod";

interface Props {
  vehicleId: string;
  onSuccess: () => void;
  onBusyChange: (busy: boolean) => void;
}

export function QuickAdd({ vehicleId, onSuccess, onBusyChange }: Props) {
  const router = useRouter();
  const [step, setStep] = useState<"quantity" | "draft" | "review">("quantity");
  const [quantity, setQuantity] = useState(1);
  const [drafts, setDrafts] = useState<QuickModDraft[]>([]);
  const [index, setIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  const submitting = useRef(false);

  function start() {
    setDrafts((current) => [
      ...current.slice(0, quantity),
      ...Array.from({ length: Math.max(0, quantity - current.length) }, createQuickModDraft),
    ]);
    setIndex(0);
    setError(null);
    setStep("draft");
  }

  async function submit() {
    if (submitting.current) return;
    const invalid = firstInvalidQuickMod(drafts);
    if (invalid) {
      setIndex(invalid.index);
      setError(invalid.error);
      setStep("draft");
      return;
    }
    submitting.current = true;
    setBusy(true);
    onBusyChange(true);
    setError(null);
    try {
      const result = await createModsBatch(vehicleId, drafts);
      if (result.success) {
        router.refresh();
        onSuccess();
      } else {
        setError(result.error);
        setUncertain(Boolean(result.uncertain));
        if (result.index !== undefined) {
          setIndex(result.index);
          setStep("draft");
        }
      }
    } catch (caught) {
      console.error("Could not confirm modification batch.", caught);
      setUncertain(true);
      setError("The save result could not be confirmed. Retry this batch or check Mod Inventory before starting over.");
    } finally {
      submitting.current = false;
      setBusy(false);
      onBusyChange(false);
    }
  }

  if (step === "quantity") return <QuickAddQuantity quantity={quantity} onChange={setQuantity} onStart={start} />;
  if (step === "draft") {
    return <QuickAddDraft draft={drafts[index]} index={index} count={drafts.length} error={error}
      onChange={(draft) => {
        setDrafts((current) => current.map((item, i) => i === index ? draft : item));
        setError(null);
      }}
      onPrevious={() => {
        setError(null);
        if (index === 0) setStep("quantity");
        else setIndex(index - 1);
      }}
      onNext={() => {
        setError(null);
        if (index === drafts.length - 1) setStep("review");
        else setIndex(index + 1);
      }}
    />;
  }
  return <QuickAddReview drafts={drafts} busy={busy} uncertain={uncertain} error={error}
    onEdit={(selected) => { setIndex(selected); setError(null); setStep("draft"); }}
    onRemove={(selected) => { setDrafts((current) => removeQuickModDraft(current, selected)); setError(null); }}
    onAdd={() => {
      setIndex(drafts.length);
      setDrafts((current) => [...current, createQuickModDraft()]);
      setError(null);
      setStep("draft");
    }}
    onSubmit={submit}
  />;
}
