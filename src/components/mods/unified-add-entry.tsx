"use client";

import { MOD_CATEGORY_GROUPS } from "@/lib/mod-categories";
import { suggestModSystem } from "@/lib/mod-category-suggestion";
import type { UnifiedModDraft } from "@/types/unified-add";
import type {
  ModStatus,
  SelectableModCategory,
} from "@/types/database";

interface UnifiedAddEntryProps {
  draft: UnifiedModDraft;
  index: number;
  total: number;
  onChange: (draft: UnifiedModDraft) => void;
  onPrevious: () => void;
  onNext: () => void;
}

const STATUS_ORDER: readonly ModStatus[] = [
  "Installed",
  "Ordered",
  "Wishlist",
];

function nextStatus(current: ModStatus): ModStatus {
  const index = STATUS_ORDER.indexOf(current);

  return STATUS_ORDER[(index + 1) % STATUS_ORDER.length];
}

export function UnifiedAddEntry({
  draft,
  index,
  total,
  onChange,
  onPrevious,
  onNext,
}: UnifiedAddEntryProps) {
  function updateDraft(values: Partial<UnifiedModDraft>) {
    onChange({
      ...draft,
      ...values,
    });
  }

  function selectSystem(system: SelectableModCategory) {
    updateDraft({
      system,
      systemOverridden: true,
    });
  }

  function changePartName(partName: string) {
    if (draft.systemOverridden) {
      updateDraft({ partName });
      return;
    }

    updateDraft({
      partName,
      system: suggestModSystem(partName),
    });
  }

  const isLast = index === total - 1;

  return (
    <div className="unified-entry">
      <div className="unified-entry__heading">
        <div>
          <p className="technical-label text-accent">
            Mod {index + 1} of {total}
          </p>

          <h3>Add Modification</h3>
        </div>

        <span className="unified-entry__step">
          Step 2 of 3
        </span>
      </div>

      <div
        className="unified-entry__progress"
        aria-label={`Modification ${index + 1} of ${total}`}
      >
        {Array.from({ length: total }, (_, progressIndex) => (
          <span
            key={progressIndex}
            data-complete={progressIndex < index}
            data-current={progressIndex === index}
          />
        ))}
      </div>

      <div className="unified-entry__card">
        {(draft.screenshotUrl || draft.screenshotFile) && (
          <div className="unified-entry__screenshot">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={draft.screenshotUrl}
              alt={`Uploaded screenshot for ${draft.partName || "this modification"}`}
            />
            <span>Screenshot attached</span>
          </div>
        )}

        <label className="field-label unified-entry__field">
          <span className="unified-entry__field-heading">
            <span>Part Name *</span>

            {!draft.systemOverridden && draft.partName.trim() && (
              <span className="unified-entry__auto">
                ✓ AUTO
              </span>
            )}
          </span>

          <input
            type="text"
            value={draft.partName}
            maxLength={150}
            placeholder="e.g., Short Shifter"
            className="field-control mt-2"
            onChange={(event) =>
              changePartName(event.target.value)
            }
          />
        </label>

        <fieldset className="unified-entry__systems">
          <legend>
            <span>SYSTEM</span>
            <small>
              {draft.systemOverridden
                ? "Manual override"
                : "Auto-detected"}
            </small>
          </legend>

          <div className="unified-entry__system-grid">
            {MOD_CATEGORY_GROUPS.map((group) => (
              <button
                key={group.id}
                type="button"
                aria-pressed={draft.system === group.selectValue}
                onClick={() =>
                  selectSystem(group.selectValue)
                }
              >
                {group.label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="unified-entry__field">
          <span className="field-label">Status</span>

          <button
            type="button"
            className="unified-entry__status"
            data-status={draft.status}
            onClick={() =>
              updateDraft({
                status: nextStatus(draft.status),
              })
            }
          >
            <span aria-hidden="true" />
            <strong>{draft.status}</strong>
            <small>Tap to change</small>
          </button>
        </div>

        <label className="field-label unified-entry__field">
          Price Paid ($) *
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={draft.price}
            placeholder="0.00"
            className="field-control mt-2"
            onChange={(event) =>
              updateDraft({
                price: event.target.value,
              })
            }
          />
        </label>

        <label className="field-label unified-entry__field">
          Brand <span className="text-muted">(optional)</span>
          <input
            type="text"
            value={draft.brand}
            maxLength={100}
            placeholder="e.g., K-Tuned"
            className="field-control mt-2"
            onChange={(event) =>
              updateDraft({
                brand: event.target.value,
              })
            }
          />
        </label>

        <label className="field-label unified-entry__field">
          Purchase URL <span className="text-muted">(optional)</span>
          <input
            type="url"
            inputMode="url"
            value={draft.purchaseUrl}
            placeholder="https://"
            className="field-control mt-2"
            onChange={(event) =>
              updateDraft({
                purchaseUrl: event.target.value,
              })
            }
          />
        </label>

        <details className="unified-entry__more">
          <summary>+ More Details</summary>

          <div className="unified-entry__more-fields">
            <label className="field-label">
              Install Date
              <input
                type="date"
                value={draft.installDate}
                className="field-control mt-2"
                onChange={(event) =>
                  updateDraft({
                    installDate: event.target.value,
                  })
                }
              />
            </label>

            <label className="field-label">
              Notes
              <textarea
                value={draft.notes}
                maxLength={2000}
                rows={3}
                className="field-control mt-2"
                onChange={(event) =>
                  updateDraft({
                    notes: event.target.value,
                  })
                }
              />
            </label>
          </div>
        </details>
      </div>

      <div className="unified-entry__actions">
        <button
          type="button"
          className="button-secondary"
          onClick={onPrevious}
        >
          ← Previous
        </button>

        <button
          type="button"
          className="button-primary"
          onClick={onNext}
        >
          {isLast ? "Review Mods →" : "Next →"}
        </button>
      </div>

    </div>
  );
}