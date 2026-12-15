"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import type { UnifiedModDraft } from "@/types/unified-add";
import { UnifiedAddCarouselCard } from "@/components/mods/unified-add-carousel-card";

interface UnifiedAddCarouselProps {
  drafts: UnifiedModDraft[];
  activeIndex: number;
  onRemove: (index: number) => void;
  onChangeDraft: (draft: UnifiedModDraft) => void;
  onOpenPhotoPicker: (draftId: string) => void;
  onSelect: (index: number) => void;
}

export function UnifiedAddCarousel({
  drafts,
  activeIndex,
  onRemove,
  onChangeDraft,
  onOpenPhotoPicker,
  onSelect,
}: UnifiedAddCarouselProps) {
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const cancelRemovalRef = useRef<HTMLButtonElement>(null);
  const [pendingRemovalIndex, setPendingRemovalIndex] =
    useState<number | null>(null);

  useEffect(() => {
    if (pendingRemovalIndex !== null) {
      cancelRemovalRef.current?.focus();
    }
  }, [pendingRemovalIndex]);

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    pointerStart.current = { x: event.clientX, y: event.clientY };
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    const start = pointerStart.current;
    pointerStart.current = null;
    if (!start) {
      return;
    }

    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    if (Math.abs(deltaX) < 44 || Math.abs(deltaX) <= Math.abs(deltaY)) {
      return;
    }

    const nextIndex = Math.max(
      0,
      Math.min(drafts.length - 1, activeIndex + (deltaX < 0 ? 1 : -1)),
    );
    if (nextIndex !== activeIndex) {
      onSelect(nextIndex);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (
      event.target instanceof HTMLElement &&
      event.target.closest("input, textarea, select, [contenteditable='true']")
    ) {
      return;
    }

    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
      return;
    }

    event.preventDefault();
    const nextIndex = Math.max(
      0,
      Math.min(
        drafts.length - 1,
        activeIndex + (event.key === "ArrowRight" ? 1 : -1),
      ),
    );
    if (nextIndex !== activeIndex) {
      onSelect(nextIndex);
    }
  }

  return (
    <section
      className="unified-carousel"
      aria-label="Modification draft carousel"
      aria-roledescription="carousel"
    >
      <div
        className="unified-carousel__stage"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          pointerStart.current = null;
        }}
      >
        {drafts.map((draft, index) => (
          <UnifiedAddCarouselCard
            key={draft.id}
            draft={draft}
            index={index}
            total={drafts.length}
            activeIndex={activeIndex}
            onSelect={onSelect}
            onChangeDraft={onChangeDraft}
            onOpenPhotoPicker={() => onOpenPhotoPicker(draft.id)}
            onRemove={() => setPendingRemovalIndex(index)}
          />
        ))}
      </div>

      <p
        id="unified-carousel-remove-help"
        className="unified-carousel__visually-hidden"
      >
        Remove the active unsaved draft from this batch. Confirmation is
        required.
      </p>

      <nav className="unified-carousel__navigation" aria-label="Carousel controls">
        <button
          type="button"
          className="unified-carousel__arrow"
          aria-label="Previous modification"
          disabled={activeIndex === 0}
          onClick={() => onSelect(activeIndex - 1)}
        >
          <span aria-hidden="true">‹</span>
        </button>

        <div
          className="unified-carousel__dots"
          role="group"
          aria-label="Choose a modification"
        >
          {drafts.map((draft, index) => (
            <button
              key={draft.id}
              type="button"
              className="unified-carousel__dot"
              data-active={index === activeIndex}
              aria-label={`Go to mod ${index + 1}`}
              aria-current={index === activeIndex ? "step" : undefined}
              onClick={() => onSelect(index)}
            >
              <span />
            </button>
          ))}
        </div>

        <button
          type="button"
          className="unified-carousel__arrow"
          aria-label="Next modification"
          disabled={activeIndex === drafts.length - 1}
          onClick={() => onSelect(activeIndex + 1)}
        >
          <span aria-hidden="true">›</span>
        </button>
      </nav>

      {pendingRemovalIndex !== null && (
        <div className="unified-carousel__remove-confirmation-backdrop">
          <section
            className="unified-carousel__remove-confirmation"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="unified-carousel-remove-title"
            aria-describedby="unified-carousel-remove-description"
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                setPendingRemovalIndex(null);
              }
            }}
          >
            <h2 id="unified-carousel-remove-title">
              Remove this draft?
            </h2>

            <p id="unified-carousel-remove-description">
              This removes the unsaved modification draft from the current
              batch.
            </p>

            <div className="unified-carousel__remove-confirmation-actions">
              <button
                ref={cancelRemovalRef}
                type="button"
                className="unified-carousel__remove-cancel"
                onClick={() => setPendingRemovalIndex(null)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="unified-carousel__remove-confirm"
                onClick={() => {
                  onRemove(pendingRemovalIndex);
                  setPendingRemovalIndex(null);
                }}
              >
                Remove Draft
              </button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
