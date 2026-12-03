import type { ModCategory } from "@/types/database";

export interface ModVisual {
  key: string;
  label: string;
  assetPath: string | null;
}

// Keys with a finished static asset at /public/mod-visuals/<key>.webp.
// Keys not listed here render the neutral placeholder tile instead of a broken image.
const AVAILABLE_VISUAL_ASSETS: ReadonlySet<string> = new Set<string>([
  "cold-air-intake",
  "short-shifter",
  "coilovers",
  "sway-bar",
  "exhaust",
  "turbo-intercooler",
  "wheels",
  "spoiler-wing",
  "splitter-lip",
  "window-visors",
  "lights",
  "dash-cam",
  "steering-wheel-shift-knob",
  "floor-mats",
  "filters",
  "spark-plugs",
  "battery",
  "system-power",
  "system-interior",
  "system-exterior",
  "system-maintenance",
  "universal-part",
]);

const PART_RULES: ReadonlyArray<{ key: string; label: string; pattern: RegExp }> = [
  { key: "spark-plugs", label: "SPARK PLUGS", pattern: /spark\s*plug|ignition\s*coil/ },
  { key: "filters", label: "FILTER", pattern: /(oil|air|cabin|fuel)\s*filter/ },
  { key: "cold-air-intake", label: "INTAKE", pattern: /intake|\bcai\b/ },
  { key: "steering-wheel-shift-knob", label: "STEERING", pattern: /steering\s*wheel|shift(er)?\s*knob/ },
  { key: "short-shifter", label: "SHIFTER", pattern: /shifter/ },
  { key: "coilovers", label: "COILOVERS", pattern: /coil\s*over|coilover|suspension|strut|shock|lowering\s*spring/ },
  { key: "sway-bar", label: "SWAY BAR", pattern: /sway|anti[\s-]*roll|stabili[sz]er/ },
  { key: "exhaust", label: "EXHAUST", pattern: /exhaust|muffler|cat[\s-]*back|downpipe|axle[\s-]*back|header/ },
  { key: "turbo-intercooler", label: "TURBO", pattern: /turbo|intercooler|supercharger/ },
  { key: "wheels", label: "WHEELS", pattern: /\bwheels?\b|\brims?\b/ },
  { key: "spoiler-wing", label: "SPOILER", pattern: /spoiler|\bwing\b/ },
  { key: "splitter-lip", label: "SPLITTER", pattern: /splitter|\blip\b/ },
  { key: "window-visors", label: "VISORS", pattern: /visor|rain\s*guard|wind\s*deflector/ },
  { key: "lights", label: "LIGHTING", pattern: /head\s*light|tail\s*light|headlight|taillight|led\s*bulb/ },
  { key: "dash-cam", label: "DASH CAM", pattern: /dash\s*cam|dashcam/ },
  { key: "floor-mats", label: "FLOOR MATS", pattern: /floor\s*mat|all[\s-]*weather\s*mat|\bmats?\b/ },
  { key: "battery", label: "BATTERY", pattern: /battery/ },
];

const SYSTEM_VISUALS: Record<string, { key: string; label: string }> = {
  Engine: { key: "system-power", label: "POWER MOD" },
  "Power Mods": { key: "system-power", label: "POWER MOD" },
  Exhaust: { key: "system-power", label: "POWER MOD" },
  Suspension: { key: "system-power", label: "POWER MOD" },
  Electronics: { key: "system-power", label: "POWER MOD" },
  Interior: { key: "system-interior", label: "INTERIOR" },
  Exterior: { key: "system-exterior", label: "EXTERIOR" },
  "Wheels/Tires": { key: "system-exterior", label: "EXTERIOR" },
  "Maintenance Parts": { key: "system-maintenance", label: "MAINT" },
};

const UNIVERSAL_VISUAL = { key: "universal-part", label: "PART" };

export function getModVisual(
  partName: string,
  system: ModCategory | string,
): ModVisual {
  const normalized = partName.toLowerCase().replace(/[^a-z0-9\s-]/g, " ");
  const specific = PART_RULES.find((rule) => rule.pattern.test(normalized));
  const match = specific ?? SYSTEM_VISUALS[system] ?? UNIVERSAL_VISUAL;

  return {
    key: match.key,
    label: match.label,
    assetPath: AVAILABLE_VISUAL_ASSETS.has(match.key)
      ? `/mod-visuals/${match.key}.webp`
      : null,
  };
}
