"use client";

import { useState } from "react";
import { type Mod, type ModStatus } from "@/types/database";
import { MOD_CATEGORY_GROUPS, type ModCategoryGroupId } from "@/lib/mod-categories";
import { ModCard } from "@/components/mods/mod-card";
import { ModListFilterControls } from "@/components/mods/mod-list-filter-controls";

const categoryGroups = MOD_CATEGORY_GROUPS;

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

  const handleCategoryFilterClick = (
    category: ModCategoryGroupId | "all",
  ) => {
    setCategoryFilter(category);
  };

  return (
    <section className="open-build__mod-list">
      <ModListFilterControls
        statusFilter={statusFilter}
        statusCounts={statusCounts}
        onStatusSelect={handleStatusFilterClick}
        categoryFilter={categoryFilter}
        onCategorySelect={handleCategoryFilterClick}
      />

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
