"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { AuthFrame } from "@/components/auth/AuthFrame";
import {
  AuthBanner,
  PasswordInput,
  PrimaryButton,
  FieldLabel,
} from "@/components/auth/primitives";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  // Recovery links arrive as ?token_hash=...&type=recovery. We defer the
  // verifyOtp call until form submit so email-link scanners that prefetch the
  // URL (Gmail, Outlook, etc.) only fetch the HTML — the single-use token
  // isn't burned until the real user submits a new password.
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const supabase = createSupabaseBrowserClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    if (tokenHash && type) {
      const { error: verifyErr } = await supabase.auth.verifyOtp({
        type: type as "recovery",
        token_hash: tokenHash,
      });
      if (verifyErr) {
        setError("This reset link is invalid or has expired. Request a new one.");
        setLoading(false);
        return;
      }
    }

    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    await supabase.auth.signOut();
    router.replace("/login?reset=1");
  };

  return (
    <AuthFrame
      eyebrow="Fresh pen, fresh ink"
      headline={
        <>
          Sign the
          <br />
          <span className="italic-serif" style={{ color: "var(--accent-c)" }}>
            new brief.
          </span>
        </>
      }
      subheadline="Choose a password you'll remember. You'll be signed out of every session and will sign back in with the new credentials."
    >
      <h2 className="font-display" style={{ fontSize: 32, marginBottom: 6 }}>
        Set a new password
      </h2>
      <p
        className="mb-8"
        style={{ fontSize: 14, color: "var(--text-muted)", lineHeight: 1.55 }}
      >
        Minimum six characters. For this account only — other sessions will be
        signed out.
      </p>

      {error && <AuthBanner tone="error">{error}</AuthBanner>}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <div className="mb-1.5">
            <FieldLabel>New password</FieldLabel>
          </div>
          <PasswordInput
            value={password}
            onChange={setPassword}
            show={showPassword}
            onToggleShow={() => setShowPassword((s) => !s)}
            placeholder="At least 6 characters"
            autoComplete="new-password"
          />
        </div>

        <div>
          <div className="mb-1.5">
            <FieldLabel>Confirm new password</FieldLabel>
          </div>
          <PasswordInput
            value={confirmPassword}
            onChange={setConfirmPassword}
            show={showPassword}
            onToggleShow={() => setShowPassword((s) => !s)}
            placeholder="Re-enter password"
            autoComplete="new-password"
          />
        </div>

        <PrimaryButton type="submit" disabled={loading}>
          {loading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            "Update password"
          )}
        </PrimaryButton>
      </form>

      <p
        className="mt-8 text-center"
        style={{ fontSize: 14, color: "var(--text-muted)" }}
      >
        <Link
          href="/login"
          className="underline underline-offset-2"
          style={{ color: "var(--accent-c)" }}
        >
          Back to sign in
        </Link>
      </p>
    </AuthFrame>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div
          className="flex h-screen items-center justify-center"
          style={{ background: "var(--paper)" }}
        >
          <Loader2 className="h-6 w-6 animate-spin" style={{ color: "var(--text-faint)" }} />
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
