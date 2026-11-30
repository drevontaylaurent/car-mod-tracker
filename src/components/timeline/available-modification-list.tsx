"use client";

import type { Mod } from "@/types/database";

interface AvailableModificationListProps {
  mods: Mod[];
  selectedModIds: string[];
  disabled: boolean;
  onToggle: (modificationId: string) => void;
}

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function AvailableModificationList({
  mods,
  selectedModIds,
  disabled,
  onToggle,
}: AvailableModificationListProps) {
  return (
    <ul className="build-timeline__available-mods">
      {mods.map((mod) => (
        <li key={mod.id}>
          <label className="build-timeline__available-mod">
            <input
              type="checkbox"
              checked={selectedModIds.includes(mod.id)}
              onChange={() => onToggle(mod.id)}
              disabled={disabled}
            />
            {mod.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={mod.photoUrl} alt="" />
            ) : (
              <span className="build-timeline__available-mod-marker">
                {mod.category.slice(0, 1)}
              </span>
            )}
            <span className="build-timeline__available-mod-copy">
              <strong>{mod.part_name}</strong>
              <small>
                {[mod.category, mod.status].join(" · ")} ·{" "}
                {currencyFormatter.format(mod.cost)}
              </small>
            </span>
          </label>
        </li>
      ))}
      {mods.length === 0 && (
        <li className="build-timeline__no-mods">
          No unassigned modifications match that search.
        </li>
      )}
    </ul>
  );
}
