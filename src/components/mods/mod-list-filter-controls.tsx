"use client";

import { useEffect, useRef, useState } from "react";
import {
  MOD_CATEGORY_GROUPS,
  type ModCategoryGroupId,
} from "@/lib/mod-categories";
import type { ModStatus } from "@/types/database";

const statusOptions: ModStatus[] = ["Wishlist", "Ordered", "Installed"];
const categoryLabels: Record<ModCategoryGroupId, string> = {
  power: "Power",
  interior: "Interior",
  exterior: "Exterior",
  maintenance: "Maintenance",
};

type CategoryFilter = ModCategoryGroupId | "all";

interface ModListFilterControlsProps {
  statusFilter: ModStatus;
  statusCounts: Record<ModStatus, number>;
  onStatusSelect: (status: ModStatus) => void;
  categoryFilter: CategoryFilter;
  onCategorySelect: (category: CategoryFilter) => void;
}

export function ModListFilterControls({
  statusFilter,
  statusCounts,
  onStatusSelect,
  categoryFilter,
  onCategorySelect,
}: ModListFilterControlsProps) {
  const [openFilter, setOpenFilter] = useState<"status" | "category" | null>(
    null,
  );
  const controlsRef = useRef<HTMLDivElement>(null);
  const statusTriggerRef = useRef<HTMLButtonElement>(null);
  const categoryTriggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!openFilter) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !controlsRef.current?.contains(event.target)
      ) {
        setOpenFilter(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpenFilter(null);
      (openFilter === "status"
        ? statusTriggerRef.current
        : categoryTriggerRef.current
      )?.focus();
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openFilter]);

  const toggleFilter = (filter: "status" | "category") => {
    setOpenFilter((current) => (current === filter ? null : filter));
  };

  const selectStatus = (status: ModStatus) => {
    onStatusSelect(status);
    setOpenFilter(null);
    statusTriggerRef.current?.focus();
  };

  const selectCategory = (category: CategoryFilter) => {
    onCategorySelect(category);
    setOpenFilter(null);
    categoryTriggerRef.current?.focus();
  };

  return (
    <div className="open-build__filter-row" ref={controlsRef}>
      <div className="open-build__filter-dropdown">
        <button
          ref={statusTriggerRef}
          type="button"
          className="open-build__filter-trigger"
          aria-expanded={openFilter === "status"}
          aria-controls="mod-status-filter-options"
          onClick={() => toggleFilter("status")}
        >
          <span>
            {statusFilter} ({statusCounts[statusFilter]})
          </span>
          <svg aria-hidden="true" viewBox="0 0 16 16">
            <path d="m4 6 4 4 4-4" />
          </svg>
        </button>
        {openFilter === "status" && (
          <div
            id="mod-status-filter-options"
            className="open-build__filter-menu"
            role="group"
            aria-label="Filter modifications by status"
          >
            {statusOptions.map((status) => (
              <button
                key={status}
                type="button"
                className="open-build__filter-option"
                aria-pressed={statusFilter === status}
                onClick={() => selectStatus(status)}
              >
                <span>{status}</span>
                <span className="open-build__filter-option-count">
                  ({statusCounts[status]})
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="open-build__filter-dropdown open-build__filter-dropdown--category">
        <button
          ref={categoryTriggerRef}
          type="button"
          className="open-build__filter-trigger open-build__filter-trigger--category"
          aria-expanded={openFilter === "category"}
          aria-controls="mod-category-filter-options"
          onClick={() => toggleFilter("category")}
        >
          <svg
            className="open-build__filter-icon"
            aria-hidden="true"
            viewBox="0 0 16 16"
          >
            <path d="M2 3h12L9.5 8v4.5l-3 1V8L2 3Z" />
          </svg>
          <span>
            {categoryFilter === "all" ? "Filter" : categoryLabels[categoryFilter]}
          </span>
        </button>
        {openFilter === "category" && (
          <div
            id="mod-category-filter-options"
            className="open-build__filter-menu open-build__filter-menu--right"
            role="group"
            aria-label="Filter modifications by category"
          >
            {categoryFilter !== "all" && (
              <button
                type="button"
                className="open-build__filter-option"
                aria-pressed="false"
                onClick={() => selectCategory("all")}
              >
                Clear filter
              </button>
            )}
            {MOD_CATEGORY_GROUPS.map((group) => (
              <button
                key={group.id}
                type="button"
                className="open-build__filter-option"
                aria-pressed={categoryFilter === group.id}
                onClick={() => selectCategory(group.id)}
              >
                {categoryLabels[group.id]}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
