import type { SelectableModCategory } from "@/types/database";

interface CategoryRule {
  category: SelectableModCategory;
  terms: readonly string[];
}

const CATEGORY_RULES: readonly CategoryRule[] = [
  {
    category: "Power Mods",
    terms: [
      "cold air intake",
      "short ram intake",
      "intake",
      "exhaust",
      "header",
      "headers",
      "turbo",
      "supercharger",
      "intercooler",
      "tune",
      "ecu",
      "short shifter",
      "sway bar",
      "rear sway bar",
      "anti roll bar",
      "coilover",
      "coilovers",
      "lowering springs",
      "suspension",
      "brake kit",
      "brakes",
    ],
  },
  {
    category: "Interior",
    terms: [
      "head unit",
      "carplay",
      "radio",
      "shift knob",
      "steering wheel",
      "seat",
      "seats",
      "seat cover",
      "seat covers",
      "floor mat",
      "floor mats",
      "interior lighting",
      "gauge",
      "dash cam",
      "dash camera",
    ],
  },
  {
    category: "Exterior",
    terms: [
      "spoiler",
      "wing",
      "duckbill",
      "splitter",
      "front splitter",
      "front lip",
      "side skirt",
      "side skirts",
      "diffuser",
      "window visor",
      "window visors",
      "headlight",
      "headlights",
      "taillight",
      "taillights",
      "grille",
      "bumper",
      "wheel",
      "wheels",
      "rim",
      "rims",
      "exterior lighting",
    ],
  },
  {
    category: "Maintenance Parts",
    terms: [
      "oil filter",
      "air filter",
      "cabin filter",
      "spark plug",
      "spark plugs",
      "battery",
      "wiper blade",
      "wiper blades",
      "fluid",
      "fluids",
      "belt",
      "belts",
      "hose",
      "hoses",
      "replacement bulb",
      "maintenance",
      "service",
      "repair",
    ],
  },
];

function normalizePartName(value: string): string {
  return ` ${value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()} `;
}

export function suggestModSystem(
  partName: string,
): SelectableModCategory {
  const normalized = normalizePartName(partName);

  let result: SelectableModCategory = "Maintenance Parts";
  let bestMatchLength = 0;

  for (const rule of CATEGORY_RULES) {
    for (const term of rule.terms) {
      const normalizedTerm = term.replace(/[^a-z0-9]+/g, " ");

      if (
        normalizedTerm.length > bestMatchLength &&
        normalized.includes(` ${normalizedTerm} `)
      ) {
        bestMatchLength = normalizedTerm.length;
        result = rule.category;
      }
    }
  }

  return result;
}