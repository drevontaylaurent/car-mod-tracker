"use client";

import { useActionState } from "react";
import { requestQuickAccess } from "@/actions/auth";
import type { AuthFormState } from "@/types/auth";

export type QuickAccessIntent = "sign-in" | "sign-up";

const initialState: AuthFormState = { success: false };

interface QuickAccessFormProps {
  intent: QuickAccessIntent;
}

export function QuickAccessForm({ intent }: QuickAccessFormProps) {
  const [state, formAction, isPending] = useActionState(
    requestQuickAccess,
    initialState,
  );
  const isSignUp = intent === "sign-up";
  const idPrefix = isSignUp ? "sign-up" : "quick-access";

  return (
    <form
      action={formAction}
      className="login-credentials-form"
      aria-busy={isPending}
      aria-labelledby={`${idPrefix}-heading`}
    >
      <input type="hidden" name="intent" value={intent} />
      <p id={`${idPrefix}-heading`} className="login-auth-panel__eyebrow">
        {isSignUp ? "CREATE YOUR GARAGE" : "QUICK ACCESS"}
      </p>
      <div className="login-credentials-form__field">
        <label htmlFor={`${idPrefix}-email`} className="field-label">
          Email address
        </label>
        <input
          id={`${idPrefix}-email`}
          name="quickAccessEmail"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          placeholder="you@example.com"
          className="field-control"
        />
      </div>

      {state.error && (
        <p role="alert" className="state-message login-credentials-form__message" data-tone="error">
          {state.error}
        </p>
      )}
      {state.message && (
        <p role="status" className="state-message login-credentials-form__message" data-tone="success">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className={`${isSignUp ? "button-secondary" : "button-primary"} login-credentials-form__submit`}
      >
        {isPending
          ? "Sending..."
          : isSignUp
            ? "SEND SIGN-UP LINK"
            : "SEND QUICK ACCESS LINK"}
      </button>
    </form>
  );
}
