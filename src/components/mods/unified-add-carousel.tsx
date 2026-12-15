"use client";

import { useRef, type KeyboardEvent, type PointerEvent } from "react";
import type { UnifiedModDraft } from "@/types/unified-add";
import { UnifiedAddCarouselCard } from "@/components/mods/unified-add-carousel-card";

interface UnifiedAddCarouselProps {
  drafts: UnifiedModDraft[];
  activeIndex: number;
  onSelect: (index: number) => void;
}

export function UnifiedAddCarousel({
  drafts,
  activeIndex,
  onSelect,
}: UnifiedAddCarouselProps) {
  const pointerStart = useRef<{ x: number; y: number } | null>(null);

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
          />
        ))}
      </div>

      <p
        id="unified-carousel-remove-help"
        className="unified-carousel__visually-hidden"
      >
        Draft removal is disabled in this mission. No draft can be cleared or
        deleted here.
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
    </section>
  );
}
