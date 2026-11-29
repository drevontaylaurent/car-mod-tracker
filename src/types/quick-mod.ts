import type { ModStatus, SelectableModCategory } from "./database.ts";

export interface QuickModDraft {
  id: string;
  part_name: string;
  brand: string;
  category: SelectableModCategory;
  categoryOverridden: boolean;
  status: ModStatus;
  cost: string;
  purchase_url: string;
  install_date: string;
  notes: string;
}

export type QuickModResult =
  | { success: true }
  | { success: false; error: string; index?: number; uncertain?: boolean };
