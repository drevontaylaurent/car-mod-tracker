import { suggestModSystem } from "@/lib/mod-category-suggestion";
import type { UnifiedModDraft } from "@/types/unified-add";

interface ScreenshotOcrResult {
  id: string;
  fileName: string;
  text: string;
}

export interface ParsedScreenshotMod {
  draft: UnifiedModDraft;
  sourceFileName: string;
  rawText: string;
  warnings: string[];
}

const PRODUCT_HINTS = [
  "dash cam",
  "intake",
  "exhaust",
  "shifter",
  "spoiler",
  "splitter",
  "sway bar",
  "coilover",
  "headlight",
  "taillight",
  "floor mat",
  "floor mats",
  "window visor",
  "window visors",
  "intercooler",
  "turbo",
  "supercharger",
  "steering wheel",
  "shift knob",
  "air filter",
  "oil filter",
  "spark plug",
  "spark plugs",
];

function cleanLine(value: string): string {
  return value
    .replace(/\s+/g, " ")
    .replace(/^[^\w$]+|[^\w).,%+\-/:$]+$/g, "")
    .trim();
}

function findBrand(lines: string[]): string {
  for (const line of lines) {
    const match = line.match(/^brand\s+(.+)$/i);

    if (match?.[1]) {
      return cleanLine(match[1]).slice(0, 100);
    }
  }

  return "";
}

function findProductName(lines: string[]): string {
  const candidates = lines
    .map(cleanLine)
    .filter((line) => line.length >= 5 && line.length <= 180);

  for (const hint of PRODUCT_HINTS) {
    const match = candidates.find((line) =>
      line.toLowerCase().includes(hint),
    );

    if (match) {
      return match.slice(0, 150);
    }
  }

  return "";
}

function findPriceCandidates(text: string): number[] {
  const matches = text.matchAll(
    /\$\s*([0-9]{1,5}(?:[.,][0-9]{1,2})?)/g,
  );

  const values: number[] = [];

  for (const match of matches) {
    const normalized = match[1].replace(",", ".");

    const value = Number(normalized);

    if (
      Number.isFinite(value) &&
      value >= 0 &&
      value <= 100000
    ) {
      values.push(value);
    }
  }

  return Array.from(new Set(values));
}

export function parseScreenshotMod(
  result: ScreenshotOcrResult,
): ParsedScreenshotMod {
  const lines = result.text
    .split(/\r?\n/)
    .map(cleanLine)
    .filter(Boolean);

  const brand = findBrand(lines);
  const partName = findProductName(lines);

  const priceCandidates = findPriceCandidates(result.text);

  const warnings: string[] = [];

  let price = "";

  if (priceCandidates.length === 1) {
    price = priceCandidates[0].toFixed(2);
  } else if (priceCandidates.length > 1) {
    warnings.push(
      "Multiple prices detected. Confirm the price paid.",
    );
  } else {
    warnings.push(
      "No reliable price detected. Enter the price paid.",
    );
  }

  if (!partName) {
    warnings.push(
      "Product name could not be identified confidently.",
    );
  }

  const system = suggestModSystem(partName);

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
      status: "Installed",
      price,
      purchaseUrl: "",
      installDate: "",
      notes: "",
    },
  };
}

export function parseScreenshotMods(
  results: ScreenshotOcrResult[],
): ParsedScreenshotMod[] {
  return results.map(parseScreenshotMod);
}
