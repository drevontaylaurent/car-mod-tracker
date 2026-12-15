"use client";

import { UnifiedAddScreenshotImport } from "@/components/mods/unified-add-screenshot-import";
import type { Ref } from "react";
import type { UnifiedAddScreenshotImportHandle } from "@/components/mods/unified-add-screenshot-import";
import { parseScreenshotMods } from "@/lib/screenshot-mod-parser";
import type { UnifiedModDraft } from "@/types/unified-add";

interface UnifiedAddStartProps {
  hidden: boolean;
  quantity: number;
  onQuantityChange: (quantity: number) => void;
  onStart: () => void;
  screenshotImportRef: Ref<UnifiedAddScreenshotImportHandle>;
  onReturnToEntry?: () => void;
  onScreenshotDrafts: (
    drafts: UnifiedModDraft[],
    warnings: string[],
  ) => void;
}

interface ScreenshotResult {
  id: string;
  fileName: string;
  text: string;
  screenshotUrl: string;
  screenshotFile: File;
}

const QUICK_COUNTS = [1, 3, 5, 10] as const;

export function UnifiedAddStart({
  hidden,
  quantity,
  onQuantityChange,
  onStart,
  screenshotImportRef,
  onReturnToEntry,
  onScreenshotDrafts,
}: UnifiedAddStartProps) {
  function setQuantity(next: number) {
    onQuantityChange(Math.max(1, next));
  }

  function handleExtracted(results: ScreenshotResult[]) {
    const parsedResults = parseScreenshotMods(results);

    const drafts = parsedResults.map(
      (result) => result.draft,
    );

    const warnings = parsedResults.flatMap(
      (result) =>
        result.warnings.map(
          (warning) =>
            `${result.sourceFileName}: ${warning}`,
        ),
    );

    onScreenshotDrafts(drafts, warnings);
  }

  return (
    <div className="unified-add" hidden={hidden}>
      {onReturnToEntry && (
        <button
          type="button"
          className="unified-add__return"
          onClick={onReturnToEntry}
        >
          ← Back to Modification
        </button>
      )}

      <section className="unified-add__quick-card">
        <p className="technical-label text-accent">
          Quick Add
        </p>

        <h3 className="unified-add__question">
          How many mods are you adding?
        </h3>

        <p className="unified-add__helper">
          Set the count, then enter each modification one at a time.
        </p>

        <div className="unified-add__quantity">
          <button
            type="button"
            aria-label="Decrease number of mods"
            disabled={quantity <= 1}
            onClick={() =>
              setQuantity(quantity - 1)
            }
          >
            −
          </button>

          <output
            className="unified-add__quantity-value"
            aria-live="polite"
          >
            <strong>{quantity}</strong>

            <span>
              {quantity === 1 ? "MOD" : "MODS"}
            </span>
          </output>

          <button
            type="button"
            aria-label="Increase number of mods"
            onClick={() =>
              setQuantity(quantity + 1)
            }
          >
            +
          </button>
        </div>

        <div
          className="unified-add__presets"
          aria-label="Quick quantity choices"
        >
          {QUICK_COUNTS.map((count) => (
            <button
              type="button"
              key={count}
              aria-pressed={quantity === count}
              onClick={() => setQuantity(count)}
            >
              {count}
            </button>
          ))}
        </div>
      </section>

      <button
        type="button"
        className="button-primary unified-add__start"
        onClick={onStart}
      >
        Start Quick Add →
      </button>

      <div className="unified-add__divider">
        <span />
        <strong>OR IMPORT SCREENSHOTS</strong>
        <span />
      </div>

      <section className="unified-add__import">
        <UnifiedAddScreenshotImport
          ref={screenshotImportRef}
          onExtracted={handleExtracted}
        />

        <p className="unified-add__helper">
          Extracted information will open as editable drafts before anything is added to the build.
        </p>
      </section>
    </div>
  );
}