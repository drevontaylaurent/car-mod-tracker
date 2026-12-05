"use client";

import { useState } from "react";
import { type Mod, type ModStatus } from "@/types/database";
import { MOD_CATEGORY_GROUPS, type ModCategoryGroupId } from "@/lib/mod-categories";
import { ModCard } from "@/components/mods/mod-card";

const categoryGroups = MOD_CATEGORY_GROUPS;

interface ModListProps {
  mods: Mod[];
  statusFilter: ModStatus;
  onStatusFilterChange: (status: ModStatus) => void;
}

export function ModList({ mods, statusFilter, onStatusFilterChange }: ModListProps) {
  const [categoryFilter, setCategoryFilter] = useState<ModCategoryGroupId>(
    categoryGroups[0].id,
  );
  const statusFilteredMods = mods.filter(
    (mod) => !statusFilter || mod.status === statusFilter,
  );
  const selectedGroup = categoryGroups.find(
    (group) => group.id === categoryFilter,
  );
  const filteredMods = statusFilteredMods.filter(
    (mod) => !selectedGroup || selectedGroup.categories.includes(mod.category),
  );
  const categoryGroupCounts = new Map<ModCategoryGroupId, number>();
  for (const group of categoryGroups) {
    categoryGroupCounts.set(
      group.id,
      statusFilteredMods.filter((mod) => group.categories.includes(mod.category))
        .length,
    );
  }

  return (
    <section className="open-build__mod-list" aria-labelledby="mod-list-heading">
      <h2 id="mod-list-heading" className="sr-only">
        Mod Inventory
      </h2>

      <div className="open-build__status-filters" role="group" aria-label="Filter modifications by status">
        {([
          ["Wishlist", "Wish"],
          ["Ordered", "Ord"],
          ["Installed", "Inst"],
        ] as const).map(([value, label]) => {
          const count = mods.filter((mod) => mod.status === value).length;
          return (
            <button
              key={value}
              type="button"
              className="open-build__status-filter"
              data-status={value}
              aria-pressed={statusFilter === value}
              onClick={() => onStatusFilterChange(value)}
            >
              <span>{label}</span>
              <span>({count})</span>
            </button>
          );
        })}
      </div>

      <div className="open-build__category-strip" role="group" aria-label="Filter modifications by category">
        {categoryGroups.map((group) => (
          <button
            key={group.id}
            type="button"
            aria-pressed={categoryFilter === group.id}
            aria-label={`${group.label}: ${categoryGroupCounts.get(group.id) ?? 0}`}
            onClick={() => setCategoryFilter(group.id)}
            className="open-build__category-filter"
          >
            <span>{group.label}</span>
            <span className="open-build__category-count">
              {categoryGroupCounts.get(group.id) ?? 0}
            </span>
          </button>
        ))}
      </div>

      {filteredMods.length > 0 ? (
        <div className="open-build__mod-rows">
          {filteredMods.map((mod) => (
            <ModCard key={`${mod.id}:${mod.updated_at}`} mod={mod} />
          ))}
        </div>
      ) : (
        <div className="open-build__empty-state">
          <h3>
            {mods.length === 0 ? "No modifications tracked" : "No matching modifications"}
          </h3>
          <p>
            {mods.length === 0
              ? "Use + ADD MOD to start tracking this build."
              : "Try another status or category filter."}
          </p>
        </div>
      )}
    </section>
  );
}
