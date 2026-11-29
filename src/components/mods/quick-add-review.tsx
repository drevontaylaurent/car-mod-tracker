"use client";

import { MAX_QUICK_MODS } from "@/lib/quick-mod";
import type { QuickModDraft } from "@/types/quick-mod";

interface Props {
  drafts: QuickModDraft[];
  busy: boolean;
  uncertain: boolean;
  error: string | null;
  onEdit: (index: number) => void;
  onRemove: (index: number) => void;
  onAdd: () => void;
  onSubmit: () => void;
}

export function QuickAddReview({ drafts, busy, uncertain, error, onEdit, onRemove, onAdd, onSubmit }: Props) {
  return (
    <div className="quick-add">
      <p className="technical-label text-accent">Smart Quick Add / Step 3 of 3</p>
      <h3>Review {drafts.length} {drafts.length === 1 ? "mod" : "mods"}</h3>
      <div className="quick-add__review">
        {drafts.map((draft, index) => (
          <article className="quick-add__row" key={draft.id}>
            <p className="technical-label">{draft.category} / {draft.status}</p>
            <h4>{draft.part_name.trim() || "Part name required"}</h4>
            <p>Price paid: {draft.cost ? `$${draft.cost}` : "Required"}{draft.brand.trim() ? ` · ${draft.brand.trim()}` : ""}{draft.purchase_url.trim() ? " · Purchase link added" : ""}</p>
            <div className="quick-add__row-actions">
              <button type="button" disabled={busy || uncertain} onClick={() => onEdit(index)} aria-label={`Edit mod ${index + 1}`}>Edit</button>
              <button type="button" disabled={busy || uncertain} onClick={() => onRemove(index)} aria-label={`Remove mod ${index + 1}`}>Remove</button>
            </div>
          </article>
        ))}
      </div>
      <button type="button" className="button-secondary" disabled={busy || uncertain || drafts.length >= MAX_QUICK_MODS} onClick={onAdd}>+ Add another mod</button>
      {error && <p role="alert" className="state-message" data-tone="error">{error}</p>}
      <button type="button" className="button-primary" disabled={busy || drafts.length === 0} onClick={onSubmit}>
        {busy ? "Adding mods..." : uncertain ? "Retry batch" : `+ Add ${drafts.length} ${drafts.length === 1 ? "mod" : "mods"} to build`}
      </button>
    </div>
  );
}
