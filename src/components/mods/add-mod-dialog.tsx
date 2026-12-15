"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  createModsBatch,
  uploadModScreenshot,
} from "@/actions/mods";
import { UnifiedAddCarousel } from "@/components/mods/unified-add-carousel";
import { UnifiedAddStart } from "@/components/mods/unified-add-start";
import { UnifiedAddEntry } from "@/components/mods/unified-add-entry";
import { UnifiedAddReview } from "@/components/mods/unified-add-review";
import type { UnifiedModDraft } from "@/types/unified-add";

interface AddModDialogProps {
  vehicleId: string;
  onClose: () => void;
}

type UnifiedStep = "start" | "entry" | "review";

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

function getInitialActiveIndex(draftCount: number): number {
  return draftCount >= 3 ? Math.floor(draftCount / 2) : 0;
}

export function AddModDialog({
  vehicleId,
  onClose,
}: AddModDialogProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLElement>(null);

  const [step, setStep] =
    useState<UnifiedStep>("start");

  const [quantity, setQuantity] = useState(1);

  const [drafts, setDrafts] =
    useState<UnifiedModDraft[]>([]);

  const [activeIndex, setActiveIndex] =
    useState(0);

  const [isSaving, setIsSaving] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  useEffect(() => {
    const previousBodyOverflow = document.body.style.overflow;
    const previousDocumentOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    dialogRef.current
      ?.querySelector<HTMLButtonElement>(".add-mod__close")
      ?.focus();

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousDocumentOverflow;
    };
  }, []);

  function startQuickAdd() {
    const newDrafts = Array.from(
      { length: quantity },
      () => createDraft(),
    );
    setDrafts(newDrafts);
    setActiveIndex(getInitialActiveIndex(newDrafts.length));
    setError(null);
    setStep("entry");
  }

  function startScreenshotDrafts(
    screenshotDrafts: UnifiedModDraft[],
    warnings: string[],
  ) {
    if (screenshotDrafts.length === 0) {
      setError(
        "No modification drafts could be created from these screenshots.",
      );

      return;
    }

    setDrafts(screenshotDrafts);
    setActiveIndex(getInitialActiveIndex(screenshotDrafts.length));

    setError(
      warnings.length > 0
        ? warnings.join(" ")
        : null,
    );

    setStep("entry");
  }

  function updateActiveDraft(
    nextDraft: UnifiedModDraft,
  ) {
    setDrafts((current) =>
      current.map((draft, index) =>
        index === activeIndex
          ? nextDraft
          : draft,
      ),
    );
  }

  function goPrevious() {
    setError(null);

    if (activeIndex === 0) {
      setStep("start");
      return;
    }

    setActiveIndex((current) => current - 1);
  }

  function goNext() {
    setError(null);

    if (activeIndex === drafts.length - 1) {
      setStep("review");
      return;
    }

    setActiveIndex((current) => current + 1);
  }

  function editDraft(index: number) {
    setActiveIndex(index);
    setError(null);
    setStep("entry");
  }

  function removeDraft(index: number) {
    setDrafts((current) =>
      current.filter(
        (_, draftIndex) =>
          draftIndex !== index,
      ),
    );

    setError(null);
  }

  function addAnotherDraft() {
    const nextIndex = drafts.length;

    setDrafts((current) => [
      ...current,
      createDraft(),
    ]);

    setActiveIndex(nextIndex);
    setError(null);
    setStep("entry");
  }

  async function submitBatch() {
    if (isSaving || drafts.length === 0) {
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const persistedDrafts: UnifiedModDraft[] = [];

      for (const draft of drafts) {
        if (draft.screenshotFile && !draft.screenshotPath) {
          const upload = await uploadModScreenshot(
            vehicleId,
            draft.id,
            draft.screenshotFile,
          );

          if (!upload.success) {
            setError(upload.error);
            return;
          }

          persistedDrafts.push({
            ...draft,
            screenshotPath: upload.data.photoPath,
            screenshotUrl: upload.data.photoUrl,
          });
        } else {
          persistedDrafts.push(draft);
        }
      }

      setDrafts(persistedDrafts);

      const safeDrafts = persistedDrafts.map((draft) => {
        const {
          screenshotFile: _screenshotFile,
          ...safeDraft
        } = draft;
        void _screenshotFile;
        return safeDraft;
      });

      const result = await createModsBatch(
        vehicleId,
        safeDrafts,
      );

      if (!result.success) {
        setError(result.error);

        if (result.index !== undefined) {
          setActiveIndex(result.index);
          setStep("entry");
        }

        return;
      }

      router.refresh();
      onClose();
    } catch (caught) {
      console.error(
        "Smart Quick Add request failed.",
        caught,
      );

      setError(
        "Could not add these modifications. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="add-mod__backdrop">
      <section
        ref={dialogRef}
        id="add-mod-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-mod-heading"
        className="add-mod__sheet unified-add__sheet"
      >
        <header className="add-mod__header unified-add__header">
          <div className="unified-add__heading">
            <p className="technical-label text-accent">
              BUILD / INVENTORY
            </p>

            <h2
              id="add-mod-heading"
              className="add-mod__title unified-add__title"
            >
              Add Mod
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Close Add Modification"
            className="add-mod__close"
          >
            <span aria-hidden="true">×</span>
          </button>
        </header>

        {step === "start" && (
          <>
            {error && (
              <p
                role="alert"
                className="state-message"
                data-tone="error"
              >
                {error}
              </p>
            )}

            <UnifiedAddStart
              quantity={quantity}
              onQuantityChange={setQuantity}
              onStart={startQuickAdd}
              onScreenshotDrafts={
                startScreenshotDrafts
              }
            />
          </>
        )}

        {step === "entry" &&
          drafts[activeIndex] && (
            <>
              {error && (
                <div className="unified-add__extraction-warning">
                  <p className="technical-label text-accent">
                    Screenshot Review
                  </p>

                  <p>{error}</p>
                </div>
              )}

              <UnifiedAddCarousel
                drafts={drafts}
                activeIndex={activeIndex}
                onSelect={(index) => {
                  setActiveIndex(index);
                  setError(null);
                }}
              />

              <UnifiedAddEntry
                draft={drafts[activeIndex]}
                index={activeIndex}
                total={drafts.length}
                onChange={updateActiveDraft}
                onPrevious={goPrevious}
                onNext={goNext}
              />
            </>
          )}

        {step === "review" && (
          <UnifiedAddReview
            drafts={drafts}
            onEdit={editDraft}
            onRemove={removeDraft}
            onAddAnother={addAnotherDraft}
            onSubmit={submitBatch}
            isSaving={isSaving}
            error={error}
          />
        )}
      </section>
    </div>
  );
}