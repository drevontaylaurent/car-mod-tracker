"use client";

import { MOD_CATEGORY_GROUPS } from "@/lib/mod-categories";
import type { UnifiedModDraft } from "@/types/unified-add";

interface UnifiedAddCarouselCardProps {
  draft: UnifiedModDraft;
  index: number;
  total: number;
  activeIndex: number;
  onSelect: (index: number) => void;
  onRemove: () => void;
}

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
  onRemove,
}: UnifiedAddCarouselCardProps) {
  const offset = index - activeIndex;
  const distance = Math.abs(offset);
  const isActive = distance === 0;
  const category =
    MOD_CATEGORY_GROUPS.find((group) => group.selectValue === draft.system)
      ?.label ?? draft.system;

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
          {draft.screenshotUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={draft.screenshotUrl}
              alt={`Screenshot for ${draft.partName || "this modification"}`}
              draggable={false}
            />
          ) : (
            <span>No screenshot attached</span>
          )}
        </div>

        <div className="unified-carousel__identity">
          <h3>{draft.partName.trim() || "Untitled Mod"}</h3>
          <strong>{formatPrice(draft.price)}</strong>
        </div>

        <div className="unified-carousel__details">
          <span className="unified-carousel__category">{category}</span>
          <span className="unified-carousel__brand">
            {draft.brand.trim() || "Brand not entered"}
          </span>
          <span
            className="unified-carousel__status"
            data-status={draft.status}
          >
            {draft.status}
          </span>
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
