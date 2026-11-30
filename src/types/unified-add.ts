import type {
  ModStatus,
  SelectableModCategory,
} from "@/types/database";

export interface UnifiedModDraft {
  id: string;
  partName: string;
  brand: string;
  system: SelectableModCategory;
  systemOverridden: boolean;
  status: ModStatus;
  price: string;
  purchaseUrl: string;
  installDate: string;
  notes: string;
  screenshotUrl?: string;
  screenshotFile?: File;
  screenshotPath?: string;
}