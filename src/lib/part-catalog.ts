import type { SelectableModCategory } from "../types/database.ts";

const catalog: ReadonlyArray<{
  category: SelectableModCategory;
  terms: readonly string[];
}> = [
  { category: "Power Mods", terms: [
    "cold air intake", "short ram intake", "intake", "exhaust", "header", "headers",
    "turbo", "supercharger", "intercooler", "tune", "ecu", "short shifter",
    "sway bar", "anti roll bar", "coilover", "coilovers", "lowering springs",
    "suspension", "brakes", "brake kit",
  ] },
  { category: "Interior", terms: [
    "head unit", "carplay", "radio", "shift knob", "steering wheel", "seat",
    "seats", "seat covers", "floor mats", "interior lighting", "gauge",
    "dash camera", "dash cam",
  ] },
  { category: "Exterior", terms: [
    "spoiler", "wing", "duckbill", "front splitter", "splitter", "front lip",
    "side skirt", "side skirts", "diffuser", "window visor", "window visors",
    "headlight", "headlights", "taillight", "taillights", "grille", "bumper",
    "wheel", "wheels", "rim", "rims", "exterior lighting",
  ] },
  { category: "Maintenance Parts", terms: [
    "oil filter", "air filter", "cabin filter", "spark plug", "spark plugs",
    "battery", "wiper blade", "wiper blades", "fluid", "fluids", "belt", "belts",
    "hose", "hoses", "replacement bulb", "maintenance", "service", "repair",
  ] },
];

export function suggestModCategory(partName: string): SelectableModCategory {
  const normalized = ` ${partName.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()} `;
  let bestTermLength = 0;
  let result: SelectableModCategory = "Maintenance Parts";
  for (const group of catalog) {
    for (const term of group.terms) {
      if (term.length > bestTermLength && normalized.includes(` ${term} `)) {
        bestTermLength = term.length;
        result = group.category;
      }
    }
  }
  return result;
}

export function categoryForPartName(
  name: string,
  current: SelectableModCategory,
  overridden: boolean,
): SelectableModCategory {
  return overridden ? current : suggestModCategory(name);
}
