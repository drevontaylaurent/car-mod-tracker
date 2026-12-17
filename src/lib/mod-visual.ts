import { MOD_CATEGORY_GROUPS, type ModCategoryGroupId } from "@/lib/mod-categories";

export interface ModVisual {
  key: ModCategoryGroupId;
  assetPath: string;
}

const CATEGORY_FALLBACKS: Record<ModCategoryGroupId, ModVisual> = {
  power: {
    key: "power",
    assetPath: "/mod-visuals/fallback-power.webp",
  },
  exterior: {
    key: "exterior",
    assetPath: "/mod-visuals/fallback-exterior.webp",
  },
  interior: {
    key: "interior",
    assetPath: "/mod-visuals/fallback-interior.webp",
  },
  maintenance: {
    key: "maintenance",
    assetPath: "/mod-visuals/fallback-maintenance.webp",
  },
};

export function getModVisual(category: string): ModVisual {
  const group = MOD_CATEGORY_GROUPS.find((candidate) =>
    candidate.categories.some((value) => value === category),
  );

  return CATEGORY_FALLBACKS[group?.id ?? "power"];
}
