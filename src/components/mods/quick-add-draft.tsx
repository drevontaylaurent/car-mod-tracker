"use client";

import { MOD_CATEGORY_GROUPS } from "@/lib/mod-categories";
import { categoryForPartName } from "@/lib/part-catalog";
import { PURCHASE_URL_MAX_LENGTH } from "@/lib/purchase-url";
import { nextQuickModStatus } from "@/lib/quick-mod";
import type { QuickModDraft } from "@/types/quick-mod";

interface Props {
  draft: QuickModDraft;
  index: number;
  count: number;
  error: string | null;
  onChange: (draft: QuickModDraft) => void;
  onPrevious: () => void;
  onNext: () => void;
}

export function QuickAddDraft({ draft, index, count, error, onChange, onPrevious, onNext }: Props) {
  const set = (values: Partial<QuickModDraft>) => onChange({ ...draft, ...values });
  return (
    <div className="quick-add">
      <p className="technical-label text-accent">Smart Quick Add / Step 2 of 3</p>
      <h3>Mod {index + 1} of {count}</h3>
      <div className="quick-add__progress" aria-label={`Modification ${index + 1} of ${count}`}>
        {Array.from({ length: count }, (_, i) => <span key={i} data-active={i === index} />)}
      </div>
      <div className="add-mod__form">
        <label className="field-label add-mod__label add-mod__wide">
          Part name *
          <input className="field-control mt-2" maxLength={150} value={draft.part_name} onChange={(e) => {
            const name = e.target.value;
            set({ part_name: name, category: categoryForPartName(name, draft.category, draft.categoryOverridden) });
          }} />
        </label>
        <label className="field-label add-mod__label">
          System
          <select className="field-control mt-2" value={draft.category} onChange={(e) => {
            const selected = MOD_CATEGORY_GROUPS.find((group) => group.selectValue === e.target.value);
            if (selected) set({ category: selected.selectValue, categoryOverridden: true });
          }}>
            {MOD_CATEGORY_GROUPS.map((group) => <option key={group.id} value={group.selectValue}>{group.label}</option>)}
          </select>
        </label>
        <div className="field-label add-mod__label">
          Status *
          <button type="button" className="quick-add__status mt-2" data-status={draft.status} aria-label={`Status: ${draft.status}. Tap to change.`} onClick={() => set({ status: nextQuickModStatus(draft.status) })}>{draft.status} ↻</button>
        </div>
        <label className="field-label add-mod__label">
          Price paid (USD) *
          <input className="field-control mt-2" type="number" min="0" step="0.01" inputMode="decimal" value={draft.cost} onChange={(e) => set({ cost: e.target.value })} onBlur={() => {
            if (/^\d{1,10}(?:\.\d{1,2})?$/.test(draft.cost.trim())) set({ cost: Number(draft.cost).toFixed(2) });
          }} />
        </label>
        <label className="field-label add-mod__label">
          Brand (optional)
          <input className="field-control mt-2" maxLength={100} value={draft.brand} onChange={(e) => set({ brand: e.target.value })} />
        </label>
        <label className="field-label add-mod__label add-mod__wide">
          Purchase URL (optional)
          <input className="field-control mt-2" type="url" maxLength={PURCHASE_URL_MAX_LENGTH} placeholder="https://" value={draft.purchase_url} onChange={(e) => set({ purchase_url: e.target.value })} />
        </label>
        <label className="field-label add-mod__label add-mod__wide">
          Install date (optional)
          <input className="field-control add-mod__date mt-2" type="date" value={draft.install_date} onChange={(e) => set({ install_date: e.target.value })} />
        </label>
        <label className="field-label add-mod__label add-mod__wide">
          Notes (optional)
          <textarea className="field-control mt-2" rows={3} maxLength={2000} value={draft.notes} onChange={(e) => set({ notes: e.target.value })} />
        </label>
        {error && <p role="alert" className="state-message add-mod__wide" data-tone="error">{error}</p>}
        <div className="add-mod__actions add-mod__wide">
          <button type="button" className="button-secondary" onClick={onPrevious}>Previous</button>
          <button type="button" className="button-primary" onClick={onNext}>{index === count - 1 ? "Review Mods" : "Next"}</button>
        </div>
      </div>
    </div>
  );
}
