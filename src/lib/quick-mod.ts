import type { ModStatus } from "../types/database.ts";
import type { QuickModDraft } from "../types/quick-mod.ts";
import { readNewMod } from "./mod-input.ts";

export const MAX_QUICK_MODS = 10;

export function clampQuickModQuantity(quantity: number): number {
  return Math.max(1, Math.min(MAX_QUICK_MODS, Math.trunc(quantity)));
}

export function nextQuickModStatus(status: ModStatus): ModStatus {
  if (status === "Installed") return "Ordered";
  if (status === "Ordered") return "Wishlist";
  return "Installed";
}

export function createQuickModDraft(): QuickModDraft {
  return {
    id: crypto.randomUUID(),
    part_name: "",
    brand: "",
    category: "Maintenance Parts",
    categoryOverridden: false,
    status: "Installed",
    cost: "",
    purchase_url: "",
    install_date: "",
    notes: "",
  };
}

export function removeQuickModDraft(
  drafts: QuickModDraft[],
  index: number,
): QuickModDraft[] {
  return drafts.filter((_, draftIndex) => draftIndex !== index);
}

const MOD_FIELDS = [
  "part_name", "brand", "category", "status", "cost", "purchase_url",
  "install_date", "notes",
] as const;

export function quickModFormData(value: unknown): FormData | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const entries = new Map(Object.entries(value));
  const formData = new FormData();
  for (const field of MOD_FIELDS) {
    const fieldValue: unknown = entries.get(field);
    if (typeof fieldValue !== "string") return null;
    formData.set(field, fieldValue);
  }
  return formData;
}

export function firstInvalidQuickMod(drafts: QuickModDraft[]) {
  for (const [index, draft] of drafts.entries()) {
    const formData = quickModFormData(draft);
    if (!formData) return { index, error: "Enter valid modification details." };
    const result = readNewMod(formData);
    if (!result.success) return { index, error: result.error };
  }
  return null;
}
