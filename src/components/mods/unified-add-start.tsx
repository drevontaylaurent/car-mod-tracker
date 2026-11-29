"use client";

interface UnifiedAddStartProps {
  quantity: number;
  onQuantityChange: (quantity: number) => void;
}

const QUICK_COUNTS = [1, 3, 5, 10] as const;

export function UnifiedAddStart({
  quantity,
  onQuantityChange,
}: UnifiedAddStartProps) {
  function setQuantity(next: number) {
    onQuantityChange(Math.max(1, Math.min(10, next)));
  }

  return (
    <div className="unified-add">
      <section className="unified-add__quick-card">
        <p className="technical-label text-accent">Quick Add</p>

        <h3 className="unified-add__question">
          How many mods are you adding?
        </h3>

        <p className="unified-add__helper">
          Set the count for one-by-one mod cards, or import screenshots below.
        </p>

        <div className="unified-add__quantity">
          <button
            type="button"
            aria-label="Decrease number of mods"
            disabled={quantity <= 1}
            onClick={() => setQuantity(quantity - 1)}
          >
            −
          </button>

          <output
            className="unified-add__quantity-value"
            aria-live="polite"
          >
            <strong>{quantity}</strong>
            <span>{quantity === 1 ? "MOD" : "MODS"}</span>
          </output>

          <button
            type="button"
            aria-label="Increase number of mods"
            disabled={quantity >= 10}
            onClick={() => setQuantity(quantity + 1)}
          >
            +
          </button>
        </div>

        <div
          className="unified-add__presets"
          aria-label="Quick quantity choices"
        >
          {QUICK_COUNTS.map((count) => (
            <button
              type="button"
              key={count}
              aria-pressed={quantity === count}
              onClick={() => setQuantity(count)}
            >
              {count}
            </button>
          ))}
        </div>
      </section>

      <div className="unified-add__divider">
        <span />
        <strong>OR IMPORT SCREENSHOTS</strong>
        <span />
      </div>

      <section className="unified-add__import">
        <button
          type="button"
          className="unified-add__upload"
          disabled
          aria-label="Screenshot import coming next"
        >
          <span className="unified-add__upload-icon" aria-hidden="true">
            ▧
          </span>

          <span>
            <strong>Upload Screenshots</strong>
            <small>Receipts, orders, or product pages</small>
          </span>
        </button>

        <div className="unified-add__coming-soon">
          Screenshot extraction coming next
        </div>
      </section>

      <button
        type="button"
        className="button-primary unified-add__start"
        disabled
      >
        Start Quick Add →
      </button>

      <p className="unified-add__next-note">
        Step 2 will connect this quantity to the mod-entry cards.
      </p>
    </div>
  );
}