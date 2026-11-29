"use client";

import { clampQuickModQuantity, MAX_QUICK_MODS } from "@/lib/quick-mod";

interface Props {
  quantity: number;
  onChange: (quantity: number) => void;
  onStart: () => void;
}

export function QuickAddQuantity({ quantity, onChange, onStart }: Props) {
  return (
    <div className="quick-add">
      <p className="technical-label text-accent">Smart Quick Add / Step 1 of 3</p>
      <h3>How many mods are you adding?</h3>
      <div className="quick-add__quantity">
        <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => onChange(clampQuickModQuantity(quantity - 1))}>−</button>
        <output aria-live="polite" aria-label="Number of modifications">{quantity}</output>
        <button type="button" aria-label="Increase quantity" disabled={quantity >= MAX_QUICK_MODS} onClick={() => onChange(clampQuickModQuantity(quantity + 1))}>+</button>
      </div>
      <div className="quick-add__presets" aria-label="Quantity choices">
        {[1, 3, 5, 10].map((choice) => (
          <button type="button" key={choice} aria-pressed={quantity === choice} onClick={() => onChange(choice)}>{choice}</button>
        ))}
      </div>
      <button type="button" className="button-primary" onClick={onStart}>Start Quick Add</button>
    </div>
  );
}
