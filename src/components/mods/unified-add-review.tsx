"use client";

import type { UnifiedModDraft } from "@/types/unified-add";

interface UnifiedAddReviewProps {
  drafts: UnifiedModDraft[];
  onEdit: (index: number) => void;
  onRemove: (index: number) => void;
  onAddAnother: () => void;
  onSubmit: () => void;
  isSaving: boolean;
  error: string | null;
}

export function UnifiedAddReview({
  drafts,
  onEdit,
  onRemove,
  onAddAnother,
  onSubmit,
  isSaving,
  error,
}: UnifiedAddReviewProps) {
  return (
    <div className="unified-review">
      <div className="unified-review__heading">
        <div>
          <p className="technical-label text-accent">
            Confirmation
          </p>

          <h3>
            Review {drafts.length}{" "}
            {drafts.length === 1 ? "Mod" : "Mods"}
          </h3>
        </div>

        <span>Step 3 of 3</span>
      </div>

      <p className="unified-review__helper">
        Check everything before adding this batch to your build.
      </p>

      <div className="unified-review__list">
        {drafts.map((draft, index) => (
          <article
            key={draft.id}
            className="unified-review__card"
          >
            <div className="unified-review__content">
              {(draft.screenshotUrl || draft.screenshotFile) && (
                <div className="unified-review__thumbnail">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={draft.screenshotUrl}
                    alt=""
                  />
                </div>
              )}
              <div className="unified-review__top">
                <span>{draft.system}</span>

                <strong>
                  {draft.price
                    ? `$${Number(draft.price).toFixed(2)}`
                    : "Price required"}
                </strong>
              </div>

              <h4>
                {draft.partName.trim() || "Part name required"}
              </h4>

              <p>
                {draft.status}
                {draft.brand.trim()
                  ? ` • ${draft.brand.trim()}`
                  : ""}
              </p>

              {draft.purchaseUrl.trim() && (
                <small className="unified-review__link">
                  Purchase Link ✓
                </small>
              )}
            </div>

            <div className="unified-review__actions">
              <button
                type="button"
                disabled={isSaving}
                onClick={() => onEdit(index)}
              >
                Edit
              </button>

              <button
                type="button"
                disabled={isSaving || drafts.length === 1}
                aria-label={`Remove mod ${index + 1}`}
                onClick={() => onRemove(index)}
              >
                ×
              </button>
            </div>
          </article>
        ))}
      </div>

      <button
        type="button"
        className="button-secondary unified-review__add"
        disabled={isSaving || drafts.length >= 10}
        onClick={onAddAnother}
      >
        + Add Another Mod
      </button>

      {error && (
        <p
          role="alert"
          className="state-message"
          data-tone="error"
        >
          {error}
        </p>
      )}

      <button
        type="button"
        className="button-primary unified-review__submit"
        disabled={isSaving || drafts.length === 0}
        onClick={onSubmit}
      >
        {isSaving
          ? "Adding Mods..."
          : `+ Add ${drafts.length} ${
              drafts.length === 1 ? "Mod" : "Mods"
            } to Build`}
      </button>
    </div>
  );
}