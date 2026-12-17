import { getModVisual } from "@/lib/mod-visual";

interface ModVisualTileProps {
  category: string;
  partName?: string;
}

export function ModVisualTile({ category, partName }: ModVisualTileProps) {
  const visual = getModVisual(partName ?? "", category);

  return (
    <div
      className="open-build__mod-screenshot"
      data-visual={visual.key}
      data-fallback="true"
    >
      {visual.assetPath && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={visual.assetPath}
            alt={partName ? `${partName} category fallback` : ""}
          />
        </>
      )}
    </div>
  );
}
