import { suggestModSystem } from "@/lib/mod-category-suggestion";
import type { UnifiedModDraft } from "@/types/unified-add";

interface ScreenshotOcrResult {
  id: string;
  fileName: string;
  text: string;
  screenshotUrl?: string;
  screenshotFile?: File;
}

export interface ParsedScreenshotMod {
  draft: UnifiedModDraft;
  sourceFileName: string;
  rawText: string;
  warnings: string[];
}

const PRODUCT_HINTS = [
  "dash cam", "cold air intake", "short ram intake", "intake", "exhaust",
  "header", "shifter", "shift knob", "spoiler", "splitter", "sway bar",
  "coilover", "headlight", "taillight", "floor mat", "window visor",
  "intercooler", "turbo", "supercharger", "steering wheel", "air filter",
  "oil filter", "spark plug", "carplay", "radio", "head unit", "wheel",
  "tire", "seat cover", "spoiler", "bumper", "grille",
] as const;

const COMMON_BRANDS = [
  "Honda", "Toyota", "Ford", "Chevrolet", "BMW", "Subaru", "Mazda", "Nissan",
  "Audi", "Volkswagen", "Acura", "Lexus", "K-Tuned", "Skunk2", "AEM", "HKS",
  "Mishimoto", "BC Racing", "TEIN", "Pioneer", "Alpine", "Kenwood", "Sony",
  "Metra", "CarPlay", "Apple",
] as const;

const STOP_WORDS = [
  "electronics", "automotive", "department", "shop by", "free shipping",
  "sponsored", "search", "results", "amazon", "ebay", "order details",
  "order summary", "subtotal", "shipping", "tax", "discount",
] as const;

function cleanLine(value: string): string {
  return value.replace(/\s+/g, " ").replace(/[\u2013\u2014]/g, "-").trim();
}

function normalizeIdentity(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function findPurchaseUrl(text: string): string {
  const match = text.match(/https?:\/\/[^\s<>"')\]]+/i);
  if (!match) return "";

  try {
    const url = new URL(match[0].replace(/[.,;]+$/, ""));
    return ["http:", "https:"].includes(url.protocol) ? url.toString() : "";
  } catch {
    return "";
  }
}

function findPrice(text: string): string {
  const lines = text.split(/\r?\n/).map(cleanLine).filter(Boolean);
  const candidates = lines.flatMap((line) => {
    const matches = [...line.matchAll(/\$\s*([0-9]{1,6}(?:[,.][0-9]{1,2})?)/g)];
    return matches.map((match) => ({
      line,
      value: Number(match[1].replace(/,/g, "")),
    }));
  }).filter(({ value }) => Number.isFinite(value) && value > 0 && value < 100000);

  if (candidates.length === 0) return "";

  const individual = candidates.find(({ line }) => {
    const lower = line.toLowerCase();
    return !(
      lower.includes("order total") ||
      lower.includes("grand total") ||
      lower.includes("subtotal") ||
      lower.includes("shipping") ||
      lower.includes("tax") ||
      lower.includes("discount") ||
      lower.includes("total")
    );
  });

  return (individual ?? candidates[0]).value.toFixed(2);
}

function findBrand(lines: string[], text: string): string {
  for (const line of lines) {
    const labelMatch = line.match(/^(?:brand|manufacturer|by)\s*:?\s*(.+)$/i);
    if (labelMatch?.[1]) return cleanLine(labelMatch[1]).slice(0, 100);
  }

  for (const brand of COMMON_BRANDS) {
    if (text.toLowerCase().includes(brand.toLowerCase())) return brand;
  }

  return "";
}

function findProductLines(lines: string[]): string[] {
  const cleaned = lines.map(cleanLine).filter((line) =>
    line.length > 5 &&
    line.length < 180 &&
    !STOP_WORDS.some((word) => line.toLowerCase().includes(word)),
  );

  const hints = cleaned.filter((line) =>
    PRODUCT_HINTS.some((hint) => line.toLowerCase().includes(hint)),
  );

  return hints.length > 0 ? hints : cleaned.slice(0, 3);
}

function inferStatus(text: string): UnifiedModDraft["status"] {
  const lower = text.toLowerCase();
  if (
    lower.includes("order confirmed") ||
    lower.includes("pending") ||
    lower.includes("backordered") ||
    lower.includes("pre-order") ||
    lower.includes("shipped") ||
    lower.includes("processing")
  ) return "Ordered";
  return "Installed";
}

function mergeKey(draft: UnifiedModDraft): string {
  if (draft.purchaseUrl) {
    try {
      const url = new URL(draft.purchaseUrl);
      return `url:${url.hostname}${url.pathname}`;
    } catch {
      // The URL was already normalized by the parser.
    }
  }
  return `name:${normalizeIdentity(draft.partName)}`;
}

function mergeDrafts(
  current: UnifiedModDraft,
  next: UnifiedModDraft,
): UnifiedModDraft {
  const choose = (left: string, right: string) => left.trim() || right.trim();
  return {
    ...current,
    partName: current.partName.length >= next.partName.length ? current.partName : next.partName,
    brand: choose(current.brand, next.brand),
    system: current.systemOverridden ? current.system : (next.systemOverridden ? next.system : suggestModSystem(`${current.partName} ${next.partName}`)),
    systemOverridden: current.systemOverridden || next.systemOverridden,
    status: current.status === "Ordered" || next.status === "Ordered" ? "Ordered" : "Installed",
    price: choose(current.price, next.price),
    purchaseUrl: choose(current.purchaseUrl, next.purchaseUrl),
    notes: choose(current.notes, next.notes),
    screenshotUrl: current.screenshotUrl ?? next.screenshotUrl,
    screenshotFile: current.screenshotFile ?? next.screenshotFile,
  };
}

export function parseScreenshotMod(result: ScreenshotOcrResult): ParsedScreenshotMod {
  const lines = result.text.split(/\r?\n/).map(cleanLine).filter(Boolean);
  const productLines = findProductLines(lines);
  const partName = productLines[0]?.slice(0, 150) ?? "";
  const brand = findBrand(lines, result.text);
  const price = findPrice(result.text);
  const purchaseUrl = findPurchaseUrl(result.text);
  const system = partName ? suggestModSystem(partName) : "Maintenance Parts";
  const warnings: string[] = [];

  if (!partName) warnings.push("Product name could not be identified confidently.");
  if (!price) warnings.push("No reliable product price detected. Enter the price paid.");
  if (productLines.length > 1) warnings.push("Multiple product names were detected. Confirm the correct product.");

  return {
    sourceFileName: result.fileName,
    rawText: result.text,
    warnings,
    draft: {
      id: crypto.randomUUID(),
      partName,
      brand,
      system,
      systemOverridden: false,
      status: inferStatus(result.text),
      price,
      purchaseUrl,
      installDate: "",
      notes: "",
      screenshotUrl: result.screenshotUrl ?? "",
      screenshotFile: result.screenshotFile,
    },
  };
}

export function parseScreenshotMods(results: ScreenshotOcrResult[]): ParsedScreenshotMod[] {
  const parsed = results.map(parseScreenshotMod);
  const merged: ParsedScreenshotMod[] = [];

  for (const result of parsed) {
    const existingIndex = merged.findIndex((candidate) => {
      const candidateKey = mergeKey(candidate.draft);
      const nextKey = mergeKey(result.draft);
      if (candidateKey === nextKey) return true;

      const candidateName = normalizeIdentity(candidate.draft.partName);
      const nextName = normalizeIdentity(result.draft.partName);
      return candidateName !== "" && nextName !== "" &&
        (candidateName.includes(nextName) || nextName.includes(candidateName));
    });

    if (existingIndex >= 0) {
      const existing = merged[existingIndex];
      existing.draft = mergeDrafts(existing.draft, result.draft);
      existing.rawText = `${existing.rawText}\n${result.rawText}`;
      existing.warnings = Array.from(new Set([...existing.warnings, ...result.warnings]));
      continue;
    }

    merged.push(result);
  }

  return merged;
}
