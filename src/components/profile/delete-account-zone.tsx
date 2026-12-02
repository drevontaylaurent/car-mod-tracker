"use client";

import { useActionState, useState } from "react";
import { deleteAccount } from "@/actions/account";
import type { AuthFormState } from "@/types/auth";

const initialState: AuthFormState = { success: false };

export function DeleteAccountZone() {
  const [isOpen, setIsOpen] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [state, formAction, isPending] = useActionState(deleteAccount, initialState);

  function close() {
    if (isPending) return;
    setIsOpen(false);
    setConfirmation("");
  }

  return (
    <section
      className="grid gap-3 border border-red-500/50 p-4"
      aria-labelledby="danger-zone-heading"
    >
      <h2 id="danger-zone-heading" className="technical-label text-red-300">
        DANGER ZONE
      </h2>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="button-secondary border-red-500/60 text-red-200"
      >
        DELETE ACCOUNT
      </button>

      {isOpen && (
        <div className="profile-sheet-backdrop" role="presentation">
          <form
            action={formAction}
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-account-heading"
            aria-busy={isPending}
            className="profile-sheet"
          >
            <header>
              <div>
                <h2 id="delete-account-heading" className="text-red-300">
                  DELETE ACCOUNT
                </h2>
                <p>
                  This permanently deletes your Car Mod Tracker account, garage,
                  vehicles, modifications, diagnostics, build timeline data, and
                  associated account data.
                </p>
                <p>This cannot be undone.</p>
              </div>
            </header>

            <label htmlFor="delete-confirmation" className="field-label">
              Type DELETE to confirm
            </label>
            <input
              id="delete-confirmation"
              name="confirmation"
              type="text"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              disabled={isPending}
              className="field-control text-base"
            />

            {state.error && (
              <p role="alert" className="state-message" data-tone="error">
                {state.error}
              </p>
            )}

            <button
              type="submit"
              disabled={confirmation !== "DELETE" || isPending}
              className="button-primary !bg-red-600 !text-white"
            >
              {isPending ? "Deleting account..." : "PERMANENTLY DELETE ACCOUNT"}
            </button>
            <button
              type="button"
              onClick={close}
              disabled={isPending}
              className="button-secondary"
            >
              Cancel
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
