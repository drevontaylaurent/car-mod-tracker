"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  QuickAccessForm,
  type QuickAccessIntent,
} from "@/components/auth/quick-access-form";

const modes: QuickAccessIntent[] = ["sign-in", "sign-up"];

export function LoginForm() {
  const [mode, setMode] = useState<QuickAccessIntent>("sign-in");
  const linkError = useSearchParams().get("error") === "invalid-link";
  const isSignUp = mode === "sign-up";

  return (
    <section className="login-auth-panel" aria-labelledby="login-form-heading">
      <p className="login-auth-panel__eyebrow">ACCOUNT ACCESS / 01</p>
      <div className="login-auth-panel__heading">
        <h2 id="login-form-heading">
          {isSignUp ? "Create your garage" : "Welcome back"}
        </h2>
        <p>
          {isSignUp
            ? "Enter your email and we will send a 6-digit code. No password needed."
            : "Enter your email and we will send a 6-digit code to pick up your build."}
        </p>
      </div>

      <div className="login-mode-switch" role="group" aria-label="Account access">
        {modes.map((option, index) => {
          const selected = mode === option;

          return (
            <button
              key={option}
              type="button"
              onClick={() => setMode(option)}
              aria-pressed={selected}
              className="login-mode-switch__button"
            >
              <span className="login-mode-switch__label">
                <span className="login-mode-switch__index" aria-hidden="true">
                  0{index + 1}
                </span>
                {option === "sign-in" ? "SIGN IN" : "SIGN UP"}
              </span>
              <span className="login-mode-switch__state">
                {selected ? "ACTIVE" : "SELECT"}
              </span>
            </button>
          );
        })}
      </div>

      {linkError && (
        <p role="alert" className="state-message" data-tone="error">
          That link is invalid or expired. Request a new one below.
        </p>
      )}

      <QuickAccessForm key={mode} intent={mode} />
    </section>
  );
}
