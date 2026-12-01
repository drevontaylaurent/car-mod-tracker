"use client";

import { useSearchParams } from "next/navigation";
import { QuickAccessForm } from "@/components/auth/quick-access-form";

export function LoginForm() {
  const linkError = useSearchParams().get("error") === "invalid-link";

  return (
    <section className="login-auth-panel" aria-labelledby="login-form-heading">
      <p className="login-auth-panel__eyebrow">ACCOUNT ACCESS / 01</p>
      <div className="login-auth-panel__heading">
        <h2 id="login-form-heading">Welcome</h2>
        <p>Enter your email and we will send you a secure link. No password needed.</p>
      </div>

      {linkError && (
        <p role="alert" className="state-message" data-tone="error">
          That link is invalid or expired. Request a new one below.
        </p>
      )}

      <QuickAccessForm intent="sign-in" />
      <div style={{ height: "1.5rem" }} aria-hidden="true" />
      <QuickAccessForm intent="sign-up" />
    </section>
  );
}
