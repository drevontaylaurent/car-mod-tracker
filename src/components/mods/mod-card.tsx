"use client";

import { useState } from "react";
import type { Mod } from "@/types/database";
import { getSafePurchaseUrl } from "@/lib/purchase-url";
import { EditModSheet } from "./edit-mod-sheet";
import { ModVisualTile } from "./mod-visual-tile";

interface ModCardProps {
  mod: Mod;
}

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function ModCard({ mod }: ModCardProps) {
  const [status, setStatus] = useState(mod.status);
  const [isEditing, setIsEditing] = useState(false);
  const safePurchaseUrl = getSafePurchaseUrl(mod.purchase_url);
  const buyLabel = status === "Installed" ? "Buy Again" : "Buy";
  const statusBadge = (
    <span className="open-build__mod-status" data-status={status}>
      {status}
    </span>
  );
  const purchaseLink = safePurchaseUrl ? (
    <a
      href={safePurchaseUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${buyLabel} ${mod.part_name} (opens in a new tab)`}
      className="open-build__buy"
      onClick={(event) => event.stopPropagation()}
    >
      <span aria-hidden="true">🛒</span>
    </a>
  ) : null;

  return (
    <article
      className="open-build__mod-row"
      data-status={status}
      role="button"
      tabIndex={0}
      aria-label={`Edit ${mod.part_name}`}
      onClick={(event) => {
        if (
          event.target instanceof Element &&
          event.target.closest(".specs-sheet__backdrop")
        ) {
          return;
        }
        setIsEditing(true);
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          setIsEditing(true);
        }
      }}
    >
      <ModVisualTile partName={mod.part_name} category={mod.category} />
      <div className="open-build__part-content">
        <h3 className="open-build__part-name" title={mod.part_name}>
          {mod.part_name}
        </h3>
        <p className="open-build__part-metadata">
          {mod.brand && <span className="open-build__part-brand">{mod.brand}</span>}
          <span className="open-build__part-tag">{mod.category}</span>
        </p>
        <p className="open-build__part-cost">
          {currencyFormatter.format(mod.cost)}
        </p>
        {status !== "Wishlist" && mod.install_date && (
          <p className="open-build__part-date">
            <span className="technical-label">Install date / </span>
            <time dateTime={mod.install_date}>{mod.install_date}</time>
          </p>
        )}
        {status !== "Wishlist" && mod.notes && (
          <p className="open-build__part-notes">{mod.notes}</p>
        )}
      </div>
      <div
        className={
          status === "Wishlist"
            ? "open-build__wishlist-actions"
            : "open-build__mod-actions"
        }
      >
        {statusBadge}
        {purchaseLink}
      </div>
      <div className="open-build__part-extra">
        {status === "Wishlist" && mod.install_date && (
          <p className="open-build__part-date">
            <span className="technical-label">Install date / </span>
            <time dateTime={mod.install_date}>{mod.install_date}</time>
          </p>
        )}
        {status === "Wishlist" && mod.notes && (
          <p className="open-build__part-notes">{mod.notes}</p>
        )}
      </div>
      {isEditing && (
        <EditModSheet
          mod={mod}
          onClose={() => {
            setStatus(mod.status);
            setIsEditing(false);
          }}
        />
      )}
    </article>
  );
}
