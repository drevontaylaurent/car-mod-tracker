"use client";

import { useEffect, useRef, useState } from "react";
import { MOD_CATEGORY_GROUPS } from "@/lib/mod-categories";
import { ModVisualTile } from "@/components/mods/mod-visual-tile";
import type { ModStatus } from "@/types/database";
import type { UnifiedModDraft } from "@/types/unified-add";

interface UnifiedAddCarouselCardProps {
  draft: UnifiedModDraft;
  index: number;
  total: number;
  activeIndex: number;
  onSelect: (index: number) => void;
  onChangeDraft: (draft: UnifiedModDraft) => void;
  onOpenPhotoPicker: () => void;
  onRemove: () => void;
}

const MOD_STATUS_CYCLE: readonly ModStatus[] = [
  "Wishlist",
  "Ordered",
  "Installed",
];

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatPrice(price: string): string {
  if (!price.trim()) {
    return "—";
  }

  const amount = Number(price);
  return Number.isFinite(amount) ? currencyFormatter.format(amount) : "—";
}

export function UnifiedAddCarouselCard({
  draft,
  index,
  total,
  activeIndex,
  onSelect,
  onChangeDraft,
  onOpenPhotoPicker,
  onRemove,
}: UnifiedAddCarouselCardProps) {
  const [isPhotoActionsOpen, setIsPhotoActionsOpen] = useState(false);
  const [categoryCycleReversed, setCategoryCycleReversed] =
    useState(false);
  const [statusCycleReversed, setStatusCycleReversed] =
    useState(false);
  const photoActionsRef = useRef<HTMLDivElement>(null);
  const photoButtonRef = useRef<HTMLButtonElement>(null);

  const offset = index - activeIndex;
  const distance = Math.abs(offset);
  const isActive = distance === 0;
  const categoryGroup = MOD_CATEGORY_GROUPS.find((group) =>
    group.categories.includes(draft.system),
  );
  const categoryLabel =
    categoryGroup?.id === "power"
      ? "Power"
      : categoryGroup?.id === "maintenance"
        ? "Maintenance"
        : categoryGroup?.label ?? draft.system;
  const hasPhoto = Boolean(
    draft.screenshotUrl || draft.screenshotFile || draft.screenshotPath,
  );

  useEffect(() => {
    if (isPhotoActionsOpen) {
      photoActionsRef.current
        ?.querySelector<HTMLButtonElement>("button")
        ?.focus();
    }
  }, [isPhotoActionsOpen]);

  useEffect(() => {
    if (!isActive) {
      setIsPhotoActionsOpen(false);
    }
  }, [isActive]);

  useEffect(() => {
    const screenshotUrl = draft.screenshotUrl;
    return () => {
      if (screenshotUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(screenshotUrl);
      }
    };
  }, [draft.screenshotUrl]);

  function cycleCategory() {
    const categoryIndex = MOD_CATEGORY_GROUPS.findIndex((group) =>
      group.categories.includes(draft.system),
    );
    const nextCategory =
      MOD_CATEGORY_GROUPS[
        (categoryIndex + 1) % MOD_CATEGORY_GROUPS.length
      ];

    onChangeDraft({
      ...draft,
      system: nextCategory.selectValue,
      systemOverridden: true,
    });
    setCategoryCycleReversed((current) => !current);
  }

  function cycleStatus() {
    const statusIndex = MOD_STATUS_CYCLE.indexOf(draft.status);
    const nextStatus =
      MOD_STATUS_CYCLE[(statusIndex + 1) % MOD_STATUS_CYCLE.length];

    onChangeDraft({
      ...draft,
      status: nextStatus,
    });
    setStatusCycleReversed((current) => !current);
  }

  function openPhotoActions() {
    setIsPhotoActionsOpen(true);
  }

  function closePhotoActions(restoreFocus = true) {
    setIsPhotoActionsOpen(false);
    if (restoreFocus) {
      photoButtonRef.current?.focus();
    }
  }

  function handlePhotoAreaClick() {
    if (hasPhoto) {
      openPhotoActions();
      return;
    }

    onOpenPhotoPicker();
  }

  const mediaContent = draft.screenshotUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={draft.screenshotUrl}
      alt={`Screenshot for ${draft.partName || "this modification"}`}
      draggable={false}
    />
  ) : (
    <div
      className="unified-carousel__fallback"
      data-category={categoryGroup?.id}
    >
      <ModVisualTile
        partName={draft.partName}
        category={draft.system}
      />
    </div>
  );

  return (
    <article
      className="unified-carousel__card"
      data-active={isActive}
      role="group"
      aria-roledescription="slide"
      aria-label={`Mod ${index + 1} of ${total}`}
      aria-hidden={!isActive}
      style={{
        transform: `translate(-50%, -50%) translateX(${offset * 94}%) scale(${isActive ? 1 : distance === 1 ? 0.86 : 0.72}) rotateY(${offset * -8}deg)`,
        opacity: isActive ? 1 : distance === 1 ? 0.7 : distance === 2 ? 0.3 : 0,
        zIndex: isActive ? 30 : distance === 1 ? 20 : 10,
        pointerEvents: distance <= 1 ? "auto" : "none",
      }}
      onClick={() => {
        if (!isActive && distance === 1) {
          onSelect(index);
        }
      }}
    >
      <div className="unified-carousel__card-inner">
        <div className="unified-carousel__media">
          {isActive ? (
            <button
              ref={photoButtonRef}
              type="button"
              className="unified-carousel__media-trigger"
              aria-label={hasPhoto ? "Photo actions" : "Choose photo"}
              aria-expanded={hasPhoto ? isPhotoActionsOpen : undefined}
              aria-controls={
                hasPhoto
                  ? `unified-carousel-photo-actions-${draft.id}`
                  : undefined
              }
              onClick={handlePhotoAreaClick}
            >
              {mediaContent}
            </button>
          ) : (
            mediaContent
          )}

          {isActive && hasPhoto && isPhotoActionsOpen && (
            <div
              ref={photoActionsRef}
              id={`unified-carousel-photo-actions-${draft.id}`}
              className="unified-carousel__photo-actions"
              role="group"
              aria-label="Photo actions"
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.preventDefault();
                  closePhotoActions();
                }
              }}
            >
              <button
                type="button"
                onClick={() => {
                  closePhotoActions();
                  onOpenPhotoPicker();
                }}
              >
                Change Photo
              </button>

              <button
                type="button"
                className="unified-carousel__photo-remove"
                onClick={() => {
                  onChangeDraft({
                    ...draft,
                    screenshotUrl: undefined,
                    screenshotFile: undefined,
                    screenshotPath: undefined,
                  });
                  closePhotoActions();
                }}
              >
                Remove Photo
              </button>

              <button
                type="button"
                onClick={closePhotoActions}
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        <div className="unified-carousel__identity">
          <h3>{draft.partName.trim() || "Untitled Mod"}</h3>
          <strong>{formatPrice(draft.price)}</strong>
        </div>

        <div className="unified-carousel__details">
          {isActive ? (
            <button
              type="button"
              className="unified-carousel__category unified-carousel__badge-button"
              data-category={categoryGroup?.id}
              aria-label={`Cycle category from ${categoryLabel}`}
              title="Change category"
              onClick={cycleCategory}
            >
              {categoryLabel}
              <svg
                className="unified-carousel__cycle-icon"
                style={{
                  transform: `rotate(${categoryCycleReversed ? 180 : 0}deg)`,
                }}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20 7v5h-5" />
                <path d="M20 12a8 8 0 0 0-14.9-4" />
                <path d="M4 17v-5h5" />
                <path d="M4 12a8 8 0 0 0 14.9 4" />
              </svg>
            </button>
          ) : (
            <span
              className="unified-carousel__category"
              data-category={categoryGroup?.id}
            >
              {categoryLabel}
            </span>
          )}
          <span className="unified-carousel__brand">
            {draft.brand.trim() || "Brand not entered"}
          </span>
          {isActive ? (
            <button
              type="button"
              className="unified-carousel__status unified-carousel__badge-button"
              data-status={draft.status}
              aria-label={`Cycle status from ${draft.status}`}
              title="Change status"
              onClick={cycleStatus}
            >
              {draft.status}
              <svg
                className="unified-carousel__cycle-icon"
                style={{
                  transform: `rotate(${statusCycleReversed ? 180 : 0}deg)`,
                }}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20 7v5h-5" />
                <path d="M20 12a8 8 0 0 0-14.9-4" />
                <path d="M4 17v-5h5" />
                <path d="M4 12a8 8 0 0 0 14.9 4" />
              </svg>
            </button>
          ) : (
            <span
              className="unified-carousel__status"
              data-status={draft.status}
            >
              {draft.status}
            </span>
          )}
        </div>
      </div>

      {isActive && (
        <button
          type="button"
          className="unified-carousel__remove"
          aria-label="Remove active draft"
          aria-describedby="unified-carousel-remove-help"
          title="Remove active draft"
          onClick={(event) => {
            event.stopPropagation();
            onRemove();
          }}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 6h18M8 6V4h8v2m-11 0 1 14h12l1-14M10 11v5m4-5v5" />
          </svg>
        </button>
      )}
    </article>
  );
}
