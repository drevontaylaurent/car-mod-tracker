"use client";

import { useState } from "react";
import { MOD_CATEGORY_GROUPS } from "@/lib/mod-categories";
import { suggestModSystem } from "@/lib/mod-category-suggestion";
import type { UnifiedModDraft } from "@/types/unified-add";
import type {
  ModStatus,
  SelectableModCategory,
} from "@/types/database";

interface UnifiedAddEntryProps {
  draft: UnifiedModDraft;
  onChange: (draft: UnifiedModDraft) => void;
  onOpenScreenshots: () => void;
  onBackToGarage: () => void;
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
  onChange,
  onOpenScreenshots,
  onBackToGarage,
  onNext,
}: UnifiedAddEntryProps) {
  const [isLinkOpen, setIsLinkOpen] = useState(false);
  const [isNotesOpen, setIsNotesOpen] = useState(false);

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

  const hasScreenshot = Boolean(
    draft.screenshotUrl || draft.screenshotFile || draft.screenshotPath,
  );
  const hasPurchaseUrl = Boolean(draft.purchaseUrl.trim());
  const hasNotes = Boolean(draft.notes.trim());

  return (
    <div className="unified-entry">
      <div className="unified-entry__card">
        <label className="field-label unified-entry__field">
          <span className="unified-entry__label-row">
            <span className="unified-entry__label">MOD NAME</span>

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
            placeholder="Enter modification name"
            className="unified-entry__input"
            required
            aria-required="true"
            onChange={(event) =>
              changePartName(event.target.value)
            }
          />
        </label>

        <div className="unified-entry__form-row">
          <label className="field-label unified-entry__field">
            <span className="unified-entry__label">PRICE PAID</span>
            <span className="unified-entry__price-control">
              <span aria-hidden="true">$</span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                value={draft.price}
                placeholder="0.00"
                className="unified-entry__price-input"
                required
                aria-required="true"
                onChange={(event) =>
                  updateDraft({
                    price: event.target.value,
                  })
                }
              />
            </span>
          </label>

          <label className="field-label unified-entry__field">
            <span className="unified-entry__label">BRAND</span>
            <input
              type="text"
              value={draft.brand}
              maxLength={100}
              placeholder="Brand"
              className="unified-entry__input"
              onChange={(event) =>
                updateDraft({
                  brand: event.target.value,
                })
              }
            />
          </label>
        </div>

        <div
          className="unified-entry__toolbar"
          role="group"
          aria-label="Modification details"
        >
          <button
            type="button"
            className="unified-entry__toolbar-button"
            data-active={hasScreenshot}
            aria-label="Screenshots"
            title="Open screenshot import"
            onClick={onOpenScreenshots}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <path d="m21 15-5-5L5 21" />
            </svg>
            <span>SCREENSHOTS</span>
          </button>

          <button
            type="button"
            className="unified-entry__toolbar-button"
            data-active={isLinkOpen || hasPurchaseUrl}
            aria-expanded={isLinkOpen}
            aria-controls="unified-entry-link"
            aria-label="Link"
            onClick={() => setIsLinkOpen((open) => !open)}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M10 13.5a4.5 4.5 0 0 0 6.36 0l3-3a4.5 4.5 0 0 0-6.36-6.36l-1.72 1.72" />
              <path d="M14 10.5a4.5 4.5 0 0 0-6.36 0l-3 3A4.5 4.5 0 0 0 11 19.86l1.72-1.72" />
            </svg>
            <span>LINK</span>
          </button>

          <button
            type="button"
            className="unified-entry__toolbar-button"
            data-active={isNotesOpen || hasNotes}
            aria-expanded={isNotesOpen}
            aria-controls="unified-entry-notes"
            aria-label="Notes"
            onClick={() => setIsNotesOpen((open) => !open)}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z" />
            </svg>
            <span>NOTES</span>
          </button>
        </div>

        <div
          id="unified-entry-link"
          className="unified-entry__optional"
          hidden={!isLinkOpen}
        >
          <label className="field-label unified-entry__field">
            <span className="unified-entry__label">PURCHASE URL</span>
            <input
              type="url"
              inputMode="url"
              value={draft.purchaseUrl}
              placeholder="https://"
              className="unified-entry__input"
              onChange={(event) =>
                updateDraft({
                  purchaseUrl: event.target.value,
                })
              }
            />
          </label>
        </div>

        <div
          id="unified-entry-notes"
          className="unified-entry__optional"
          hidden={!isNotesOpen}
        >
          <label className="field-label unified-entry__field">
            <span className="unified-entry__label">NOTES</span>
            <textarea
              value={draft.notes}
              maxLength={2000}
              rows={3}
              className="unified-entry__input unified-entry__notes-input"
              onChange={(event) =>
                updateDraft({
                  notes: event.target.value,
                })
              }
            />
          </label>
        </div>

        <details className="unified-entry__more">
          <summary>More Details</summary>

          <div className="unified-entry__more-fields">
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
              <span className="unified-entry__label">STATUS</span>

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
          </div>
        </details>
      </div>

      <div className="unified-entry__actions">
        <button
          type="button"
          className="unified-entry__back"
          onClick={onBackToGarage}
        >
          Back to Garage
        </button>

        <button
          type="button"
          className="unified-entry__save"
          onClick={onNext}
        >
          Save &amp; Next
        </button>
      </div>
    </div>
  );
}