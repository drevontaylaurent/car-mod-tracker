import { SELECTABLE_MOD_CATEGORIES, MOD_STATUSES } from "../types/database.ts";
import type { ModInsert } from "../types/database.ts";
import type { ActionResult } from "../types/actions.ts";
import { normalizePurchaseUrl } from "./purchase-url.ts";

type NewModDetails = Omit<ModInsert, "id" | "vehicle_id" | "user_id">;

export function readText(
  formData: FormData,
  fieldName: string,
  label: string,
  maxLength: number,
  required: true,
): ActionResult<string>;
export function readText(
  formData: FormData,
  fieldName: string,
  label: string,
  maxLength: number,
  required: false,
): ActionResult<string | null>;
export function readText(
  formData: FormData,
  fieldName: string,
  label: string,
  maxLength: number,
  required: boolean,
): ActionResult<string | null> {
  const value = formData.get(fieldName);
  if (value === null && !required) return { success: true, data: null };
  if (typeof value !== "string") {
    return { success: false, error: `Enter a valid ${label.toLowerCase()}.` };
  }
  const normalized = value.trim();
  if (required && normalized.length === 0) {
    return { success: false, error: `${label} is required.` };
  }
  if (normalized.length > maxLength) {
    return { success: false, error: `${label} must be ${maxLength} characters or fewer.` };
  }
  return { success: true, data: normalized || null };
}

export function readEnum<T extends string>(
  formData: FormData,
  fieldName: string,
  label: string,
  values: readonly T[],
): ActionResult<T> {
  const value = formData.get(fieldName);
  const match = values.find((candidate) => candidate === value);
  if (match === undefined) {
    return { success: false, error: `Choose a valid ${label.toLowerCase()}.` };
  }
  return { success: true, data: match };
}

export function readCost(formData: FormData): ActionResult<number> {
  const value = formData.get("cost");
  if (typeof value !== "string" || !/^\d{1,10}(?:\.\d{1,2})?$/.test(value.trim())) {
    return { success: false, error: "Enter a non-negative cost with up to two decimal places." };
  }
  const cost = Number(value);
  if (!Number.isFinite(cost)) {
    return { success: false, error: "Enter a valid cost." };
  }
  return { success: true, data: cost };
}

export function readInstallDate(formData: FormData): ActionResult<string | null> {
  const value = formData.get("install_date");
  if (value === null || value === "") return { success: true, data: null };
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return { success: false, error: "Enter a valid install date." };
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    return { success: false, error: "Enter a valid install date." };
  }
  return { success: true, data: value };
}

export function readNewMod(formData: FormData): ActionResult<NewModDetails> {
  const partName = readText(formData, "part_name", "Part name", 150, true);
  const brand = readText(formData, "brand", "Brand", 100, false);
  const category = readEnum(formData, "category", "Category", SELECTABLE_MOD_CATEGORIES);
  const status = readEnum(formData, "status", "Status", MOD_STATUSES);
  const cost = readCost(formData);
  const installDate = readInstallDate(formData);
  const notes = readText(formData, "notes", "Notes", 2000, false);
  const purchaseUrl = normalizePurchaseUrl(formData.get("purchase_url"));

  if (!partName.success) return partName;
  if (!brand.success) return brand;
  if (!category.success) return category;
  if (!status.success) return status;
  if (!cost.success) return cost;
  if (!installDate.success) return installDate;
  if (!notes.success) return notes;
  if (!purchaseUrl.success) return purchaseUrl;

  return {
    success: true,
    data: {
      part_name: partName.data,
      brand: brand.data,
      category: category.data,
      status: status.data,
      cost: cost.data,
      install_date: installDate.data,
      notes: notes.data,
      purchase_url: purchaseUrl.data,
    },
  };
}
