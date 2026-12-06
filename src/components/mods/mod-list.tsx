"use client";

import { useState } from "react";
import { type Mod, type ModStatus } from "@/types/database";
import { MOD_CATEGORY_GROUPS, type ModCategoryGroupId } from "@/lib/mod-categories";
import { ModCard } from "@/components/mods/mod-card";

const categoryGroups = MOD_CATEGORY_GROUPS;
const categoryLabels: Record<ModCategoryGroupId, string> = {
  power: "Power",
  interior: "Interior",
  exterior: "Exterior",
  maintenance: "Maintenance",
};

interface ModListProps {
  mods: Mod[];
  statusFilter: ModStatus;
  onStatusFilterChange: (status: ModStatus) => void;
}

export function ModList({ mods, statusFilter, onStatusFilterChange }: ModListProps) {
  const [categoryFilter, setCategoryFilter] = useState<ModCategoryGroupId | "all">(
    "all",
  );

  const handleStatusFilterClick = (status: ModStatus) => {
    if (status === statusFilter) {
      if (categoryFilter !== "all") {
        setCategoryFilter("all");
      }
      return;
    }

    onStatusFilterChange(status);
  };

  const statusCounts = {
    Wishlist: mods.filter((mod) => mod.status === "Wishlist").length,
    Ordered: mods.filter((mod) => mod.status === "Ordered").length,
    Installed: mods.filter((mod) => mod.status === "Installed").length,
  };

  const statusFilteredMods = mods.filter((mod) => mod.status === statusFilter);
  const selectedGroup = categoryGroups.find(
    (group) => group.id === categoryFilter,
  );
  const filteredMods = statusFilteredMods.filter(
    (mod) => !selectedGroup || selectedGroup.categories.includes(mod.category),
  );
  return (
    <section className="open-build__mod-list" aria-labelledby="mod-list-heading">
      <h2 id="mod-list-heading" className="sr-only">
        Mod Inventory
      </h2>

      <div className="open-build__status-filters" role="group" aria-label="Filter modifications by status">
        <button
          type="button"
          aria-pressed={statusFilter === "Wishlist"}
          aria-label={`Wishlist modifications: ${statusCounts.Wishlist}`}
          onClick={() => handleStatusFilterClick("Wishlist")}
          className="open-build__status-filter-button"
          data-status="Wishlist"
          data-active={statusFilter === "Wishlist"}
        >
          <span>Wish</span>
          <span className="open-build__status-filter-count">({statusCounts.Wishlist})</span>
        </button>
        <button
          type="button"
          aria-pressed={statusFilter === "Ordered"}
          aria-label={`Ordered modifications: ${statusCounts.Ordered}`}
          onClick={() => handleStatusFilterClick("Ordered")}
          className="open-build__status-filter-button"
          data-status="Ordered"
          data-active={statusFilter === "Ordered"}
        >
          <span>Ord</span>
          <span className="open-build__status-filter-count">({statusCounts.Ordered})</span>
        </button>
        <button
          type="button"
          aria-pressed={statusFilter === "Installed"}
          aria-label={`Installed modifications: ${statusCounts.Installed}`}
          onClick={() => handleStatusFilterClick("Installed")}
          className="open-build__status-filter-button"
          data-status="Installed"
          data-active={statusFilter === "Installed"}
        >
          <span>Inst</span>
          <span className="open-build__status-filter-count">({statusCounts.Installed})</span>
        </button>
      </div>

      <div className="open-build__category-strip" role="group" aria-label="Filter modifications by category">
        {categoryGroups.map((group) => (
          <button
            key={group.id}
            type="button"
            aria-pressed={categoryFilter === group.id}
            aria-label={categoryLabels[group.id]}
            onClick={() => setCategoryFilter(group.id)}
            className="open-build__category-filter"
            data-active={categoryFilter === group.id}
          >
            <span>{categoryLabels[group.id]}</span>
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
