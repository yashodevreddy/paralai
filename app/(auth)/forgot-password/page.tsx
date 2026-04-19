"use client";

import { useState } from "react";
import { Turnstile } from "@marsidev/react-turnstile";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Loader2, Check } from "lucide-react";
import Link from "next/link";
import { AuthFrame } from "@/components/auth/AuthFrame";
import {
  AuthBanner,
  EditorialField,
  PrimaryButton,
} from "@/components/auth/primitives";

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaKey, setCaptchaKey] = useState(0);
  const supabase = createSupabaseBrowserClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (TURNSTILE_SITE_KEY && !captchaToken) {
      setError("Please complete the captcha");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/callback?next=/reset-password`,
      ...(captchaToken ? { captchaToken } : {}),
    });

    if (error) {
      setError(error.message);
      setCaptchaToken(null);
      setCaptchaKey((k) => k + 1);
      setLoading(false);
      return;
    }

    setSent(true);
    setLoading(false);
  };

  if (sent) {
    return (
      <AuthFrame
        eyebrow="Link dispatched"
        headline={
          <>
            A fresh brief
            <br />
            <span className="italic-serif" style={{ color: "var(--accent-c)" }}>
              is on the way.
            </span>
          </>
        }
        subheadline="Check the inbox you signed up with. Open the link within 60 minutes to set a new password."
      >
        <div
          className="flex items-center justify-center mb-4"
          style={{
            width: 48,
            height: 48,
            borderRadius: 999,
            background: "var(--risk-low-bg)",
            color: "var(--risk-low)",
          }}
        >
          <Check className="h-6 w-6" />
        </div>
        <h2 className="font-display" style={{ fontSize: 32, marginBottom: 6 }}>
          Check your email
        </h2>
        <p
          className="mb-8"
          style={{ fontSize: 14.5, color: "var(--text-muted)", lineHeight: 1.55 }}
        >
          If an account exists for <strong>{email}</strong>, we&apos;ve sent a link
          to reset your password. It expires in 60 minutes.
        </p>
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 underline underline-offset-2"
          style={{ color: "var(--accent-c)", fontSize: 14 }}
        >
          Back to sign in
        </Link>
      </AuthFrame>
    );
  }

  return (
    <AuthFrame
      eyebrow="Misplaced your signature?"
      headline={
        <>
          A fresh brief
          <br />
          <span className="italic-serif" style={{ color: "var(--accent-c)" }}>
            restores the file.
          </span>
        </>
      }
      subheadline="Tell us the email you filed under. We'll send a one-time link to set a new password. Expires in 60 minutes — use it or request another."
    >
      <h2 className="font-display" style={{ fontSize: 32, marginBottom: 6 }}>
        Reset password
      </h2>
      <p
        className="mb-8"
        style={{ fontSize: 14, color: "var(--text-muted)", lineHeight: 1.55 }}
      >
        Enter the email you signed up with. We&apos;ll send a link to set a new
        password.
      </p>

      {error && <AuthBanner tone="error">{error}</AuthBanner>}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <EditorialField
          label="Email"
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="you@chamber.in"
          required
          autoComplete="email"
        />

        {TURNSTILE_SITE_KEY && (
          <div className="flex justify-center pt-1">
            <Turnstile
              key={captchaKey}
              siteKey={TURNSTILE_SITE_KEY}
              onSuccess={setCaptchaToken}
              onError={() => setCaptchaToken(null)}
              onExpire={() => setCaptchaToken(null)}
              options={{ theme: "auto", size: "normal" }}
            />
          </div>
        )}

        <PrimaryButton type="submit" disabled={loading}>
          {loading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            "Send reset link"
          )}
        </PrimaryButton>
      </form>

      <p
        className="mt-8 text-center"
        style={{ fontSize: 14, color: "var(--text-muted)" }}
      >
        Remembered it?{" "}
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
