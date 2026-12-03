import { getModVisual } from "@/lib/mod-visual";

interface ModVisualTileProps {
  partName: string;
  category: string;
}

export function ModVisualTile({ partName, category }: ModVisualTileProps) {
  const visual = getModVisual(partName, category);

  if (visual.assetPath) {
    return (
      <div className="open-build__mod-screenshot" data-visual={visual.key}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={visual.assetPath} alt="" />
      </div>
    );
  }

  return (
    <div
      className="open-build__category-marker"
      data-visual={visual.key}
      aria-hidden="true"
    >
      {visual.label}
    </div>
  );
}
