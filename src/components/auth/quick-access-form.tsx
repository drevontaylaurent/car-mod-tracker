"use client";

import { useActionState, useState } from "react";
import { quickAccess } from "@/actions/auth";
import type { QuickAccessState } from "@/types/auth";

export type QuickAccessIntent = "sign-in" | "sign-up";

const initialState: QuickAccessState = { success: false };

function maskEmail(email: string): string {
  const [name, domain] = email.split("@");
  return `${name.slice(0, 2)}${"•".repeat(Math.max(name.length - 2, 1))}@${domain}`;
}

export function QuickAccessForm({ intent }: { intent: QuickAccessIntent }) {
  const [formKey, setFormKey] = useState(0);

  return (
    <QuickAccessFlow
      key={formKey}
      intent={intent}
      onChangeEmail={() => setFormKey((value) => value + 1)}
    />
  );
}

interface QuickAccessFlowProps {
  intent: QuickAccessIntent;
  onChangeEmail: () => void;
}

function QuickAccessFlow({ intent, onChangeEmail }: QuickAccessFlowProps) {
  const [state, formAction, isPending] = useActionState(quickAccess, initialState);
  const isSignUp = intent === "sign-up";
  const idPrefix = isSignUp ? "sign-up" : "quick-access";
  const pendingEmail = state.pendingEmail;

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

      {pendingEmail ? (
        <>
          <input type="hidden" name="quickAccessEmail" value={pendingEmail} />
          <p className="login-auth-panel__eyebrow">
            CODE SENT TO {maskEmail(pendingEmail)}
          </p>
          <div className="login-credentials-form__field">
            <label htmlFor={`${idPrefix}-code`} className="field-label">
              VERIFICATION CODE
            </label>
            <input
              id={`${idPrefix}-code`}
              name="verificationCode"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              minLength={6}
              maxLength={6}
              required
              placeholder="6-digit code"
              className="field-control"
            />
          </div>
        </>
      ) : (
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
      )}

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
        name="step"
        value={pendingEmail ? "verify" : "send"}
        disabled={isPending}
        className={`${isSignUp ? "button-secondary" : "button-primary"} login-credentials-form__submit`}
      >
        {isPending
          ? "Working..."
          : pendingEmail
            ? isSignUp
              ? "VERIFY & CREATE GARAGE"
              : "VERIFY & ENTER GARAGE"
            : isSignUp
              ? "SEND SIGN-UP CODE"
              : "SEND VERIFICATION CODE"}
      </button>

      {pendingEmail && (
        <div className="login-credentials-form__code-actions">
          <button
            type="submit"
            name="step"
            value="send"
            formNoValidate
            disabled={isPending}
            className="button-secondary login-credentials-form__submit"
          >
            RESEND CODE
          </button>
          <button
            type="button"
            onClick={onChangeEmail}
            disabled={isPending}
            className="button-secondary login-credentials-form__submit"
          >
            CHANGE EMAIL
          </button>
        </div>
      )}
    </form>
  );
}
