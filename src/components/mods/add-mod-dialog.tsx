"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  createModsBatch,
  uploadModScreenshot,
} from "@/actions/mods";
import { UnifiedAddCarousel } from "@/components/mods/unified-add-carousel";
import { UnifiedAddEntry } from "@/components/mods/unified-add-entry";
import { UnifiedAddReview } from "@/components/mods/unified-add-review";
import {
  UnifiedAddScreenshotImport,
  type UnifiedAddScreenshotImportHandle,
  type UnifiedAddScreenshotResult,
} from "@/components/mods/unified-add-screenshot-import";
import { parseScreenshotMods } from "@/lib/screenshot-mod-parser";
import type { UnifiedModDraft } from "@/types/unified-add";

interface AddModDialogProps {
  vehicleId: string;
  onClose: () => void;
}

type UnifiedStep = "entry" | "review";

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

function hasDraftContent(draft: UnifiedModDraft): boolean {
  return Boolean(
    draft.partName.trim() ||
      draft.brand.trim() ||
      draft.price.trim() ||
      draft.purchaseUrl.trim() ||
      draft.installDate ||
      draft.notes.trim() ||
      draft.screenshotUrl ||
      draft.screenshotFile ||
      draft.screenshotPath ||
      draft.systemOverridden ||
      draft.status !== "Installed",
  );
}

export function AddModDialog({
  vehicleId,
  onClose,
}: AddModDialogProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLElement>(null);
  const screenshotImportRef =
    useRef<UnifiedAddScreenshotImportHandle>(null);

  const [step, setStep] =
    useState<UnifiedStep>("entry");

  const [drafts, setDrafts] =
    useState<UnifiedModDraft[]>(() => [createDraft()]);

  const [activeIndex, setActiveIndex] =
    useState(0);

  const [isSaving, setIsSaving] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  useEffect(() => {
    return () => {
      const previewUrls = new Set(
        drafts
          .map((draft) => draft.screenshotUrl)
          .filter(
            (url): url is string =>
              Boolean(url?.startsWith("blob:")),
          ),
      );

      window.setTimeout(() => {
        const displayedUrls = new Set(
          Array.from(document.images, (image) => image.src),
        );

        for (const url of previewUrls) {
          if (!displayedUrls.has(url)) {
            URL.revokeObjectURL(url);
          }
        }
      }, 0);
    };
  }, [drafts]);

  function closeWithoutSaving() {
    if (
      drafts.some(hasDraftContent) &&
      !window.confirm(
        "Discard these unsaved modifications and return to the Build?",
      )
    ) {
      return;
    }

    onClose();
  }

  function openScreenshotPicker() {
    const screenshotImport = screenshotImportRef.current;
    if (!screenshotImport) {
      setError("The screenshot picker is unavailable. Please try again.");
      return;
    }

    setError(null);
    screenshotImport.openScreenshotPicker(setError);
  }

  useEffect(() => {
    const previousBodyOverflow = document.body.style.overflow;
    const previousDocumentOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    const initialFocus =
      dialogRef.current?.querySelector<HTMLButtonElement>(
        ".add-mod__close",
      ) ??
      dialogRef.current?.querySelector<HTMLInputElement>(
        ".unified-entry__input",
      );
    initialFocus?.focus();

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousDocumentOverflow;
    };
  }, []);

  useEffect(() => {
    if (step === "entry") {
      dialogRef.current
        ?.querySelector<HTMLInputElement>(".unified-entry__input")
        ?.focus();
    }
  }, [step]);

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

  function handleScreenshotResults(
    results: UnifiedAddScreenshotResult[],
  ) {
    if (
      drafts.some(hasDraftContent) &&
      !window.confirm(
        "Reading these screenshots will replace your unsaved modifications. Continue?",
      )
    ) {
      for (const result of results) {
        if (result.screenshotUrl.startsWith("blob:")) {
          window.setTimeout(
            () => URL.revokeObjectURL(result.screenshotUrl),
            0,
          );
        }
      }

      return;
    }

    const parsedResults = parseScreenshotMods(results);
    const screenshotDrafts = parsedResults.map(
      (result) => result.draft,
    );
    const warnings = parsedResults.flatMap(
      (result) =>
        result.warnings.map(
          (warning) =>
            `${result.sourceFileName}: ${warning}`,
        ),
    );

    startScreenshotDrafts(screenshotDrafts, warnings);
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

  function openDraftPhotoPicker(draftId: string) {
    const screenshotImport = screenshotImportRef.current;
    if (!screenshotImport) {
      setError("The photo picker is unavailable. Please try again.");
      return;
    }

    setError(null);
    screenshotImport.openPhotoPicker(
      (file, photoUrl) => {
        setDrafts((current) =>
          current.map((draft) =>
            draft.id === draftId
              ? {
                  ...draft,
                  screenshotUrl: photoUrl,
                  screenshotFile: file,
                  screenshotPath: undefined,
                }
              : draft,
          ),
        );
        setError(null);
      },
      setError,
    );
  }

  function goNext() {
    setError(null);

    const activeDraft = drafts[activeIndex];

    if (!activeDraft?.partName.trim()) {
      setError("Enter a modification name before continuing.");
      return;
    }

    const price = Number(activeDraft.price);

    if (
      !activeDraft.price.trim() ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      setError("Enter a valid price before continuing.");
      return;
    }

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
    if (index < 0 || index >= drafts.length) {
      return;
    }

    if (drafts.length === 1) {
      setDrafts([createDraft()]);
      setActiveIndex(0);
    } else {
      const nextLength = drafts.length - 1;
      setDrafts((current) =>
        current.filter(
          (_, draftIndex) =>
            draftIndex !== index,
        ),
      );
      setActiveIndex((current) => {
        if (index < current) {
          return current - 1;
        }

        return Math.min(current, nextLength - 1);
      });
    }

    setError(null);
  }

  function removeEmptyDraft() {
    if (drafts.length <= 1) {
      return;
    }

    const activeDraftIsEmpty =
      drafts[activeIndex] !== undefined &&
      !hasDraftContent(drafts[activeIndex]);
    const emptyIndex = activeDraftIsEmpty
      ? activeIndex
      : drafts.findIndex((draft) => !hasDraftContent(draft));

    if (emptyIndex >= 0) {
      removeDraft(emptyIndex);
    }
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
    <div className="add-mod__backdrop unified-add__backdrop">
      <section
        ref={dialogRef}
        id="add-mod-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-mod-heading"
        className="add-mod__sheet unified-add__sheet"
        tabIndex={-1}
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
            onClick={closeWithoutSaving}
            disabled={isSaving}
            aria-label="Close Add Modification"
            className="add-mod__close"
            hidden={step === "entry"}
          >
            <span aria-hidden="true">×</span>
          </button>
        </header>

        <UnifiedAddScreenshotImport
          ref={screenshotImportRef}
          onError={setError}
          onExtracted={handleScreenshotResults}
        />

        {step === "entry" &&
          drafts[activeIndex] && (
            <div className="unified-add__entry-layout">
              {error && (
                <p
                  role="alert"
                  className="unified-add__inline-error"
                >
                  {error}
                </p>
              )}

              <UnifiedAddCarousel
                drafts={drafts}
                activeIndex={activeIndex}
                onRemove={removeDraft}
                onChangeDraft={updateActiveDraft}
                onOpenPhotoPicker={openDraftPhotoPicker}
                onSelect={(index) => {
                  setActiveIndex(index);
                  setError(null);
                }}
              />

              <UnifiedAddEntry
                draft={drafts[activeIndex]}
                onChange={updateActiveDraft}
                onOpenScreenshots={openScreenshotPicker}
                onBackToGarage={closeWithoutSaving}
                onNext={goNext}
              />

            </div>
          )}

        {step === "entry" && drafts[activeIndex] && (
          <div
            className="unified-add__batch-counter"
            role="group"
            aria-label="Batch draft controls"
          >
            <p className="technical-label text-accent">
              ADD TO BATCH
            </p>

            <div className="unified-add__batch-counter-actions">
              <button
                type="button"
                aria-label="Remove an empty draft"
                aria-describedby="unified-batch-counter-help"
                disabled={
                  drafts.length <= 1 ||
                  !drafts.some(
                    (draft) => !hasDraftContent(draft),
                  )
                }
                onClick={removeEmptyDraft}
              >
                −
              </button>

              <output
                className="unified-add__batch-count"
                aria-live="polite"
                aria-atomic="true"
              >
                {drafts.length}{" "}
                {drafts.length === 1 ? "MOD" : "MODS"}
              </output>

              <button
                type="button"
                aria-label="Add an empty draft"
                onClick={addAnotherDraft}
              >
                +
              </button>
            </div>

            <p
              id="unified-batch-counter-help"
              className="unified-carousel__visually-hidden"
            >
              Minus removes an empty draft only. Use the active card's trash
              button to request confirmation before removing a populated
              draft.
            </p>
          </div>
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