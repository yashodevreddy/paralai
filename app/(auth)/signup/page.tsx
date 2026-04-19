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
  PasswordInput,
  PrimaryButton,
  AuthDivider,
  GoogleButton,
  FieldLabel,
} from "@/components/auth/primitives";

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

export default function SignUpPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaKey, setCaptchaKey] = useState(0);
  const supabase = createSupabaseBrowserClient();

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (TURNSTILE_SITE_KEY && !captchaToken) {
      setError("Please complete the captcha");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name },
        ...(captchaToken ? { captchaToken } : {}),
      },
    });

    if (error) {
      setError(error.message);
      setCaptchaToken(null);
      setCaptchaKey((k) => k + 1);
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);
  };

  const handleGoogleSignUp = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/callback` },
    });
    if (error) setError(error.message);
  };

  if (success) {
    return (
      <AuthFrame
        eyebrow="Check your inbox"
        headline={
          <>
            One last step —
            <br />
            <span className="italic-serif" style={{ color: "var(--accent-c)" }}>
              confirm your address.
            </span>
          </>
        }
        subheadline="We've sent a confirmation link to your email. Click it to activate your account and sign in."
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
          We&apos;ve sent a confirmation link to <strong>{email}</strong>. Click it
          to activate your account — it&apos;ll expire in 60 minutes.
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
      eyebrow="File your first brief"
      headline={
        <>
          The chamber is ready.
          <br />
          <span className="italic-serif" style={{ color: "var(--accent-c)" }}>
            Pick up your pen.
          </span>
        </>
      }
      subheadline="Create an account and start your 14-day trial. No card required. Encrypted end-to-end; your drafts are never used to train any model."
    >
      <h2 className="font-display" style={{ fontSize: 32, marginBottom: 6 }}>
        Create account
      </h2>
      <p className="mb-8" style={{ fontSize: 14, color: "var(--text-muted)" }}>
        Or{" "}
        <Link
          href="/login"
          className="underline underline-offset-2"
          style={{ color: "var(--accent-c)" }}
        >
          sign in to an existing account
        </Link>
        .
      </p>

      {error && <AuthBanner tone="error">{error}</AuthBanner>}

      <form onSubmit={handleSignUp} className="flex flex-col gap-4">
        <EditorialField
          label="Full name"
          value={name}
          onChange={setName}
          placeholder="Adv. Priya Sharma"
          required
          autoComplete="name"
        />
        <EditorialField
          label="Email"
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="you@chamber.in"
          required
          autoComplete="email"
        />

        <div>
          <div className="mb-1.5">
            <FieldLabel>Password</FieldLabel>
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
            "Create account"
          )}
        </PrimaryButton>
      </form>

      <AuthDivider label="or" />

      <GoogleButton onClick={handleGoogleSignUp} />

      <p
        className="mt-8 text-center"
        style={{ fontSize: 12.5, color: "var(--text-faint)", lineHeight: 1.55 }}
      >
        By creating an account you agree to our{" "}
        <Link
          href="/terms"
          className="underline underline-offset-2"
          style={{ color: "var(--text-muted)" }}
        >
          Terms
        </Link>{" "}
        and{" "}
        <Link
          href="/privacy"
          className="underline underline-offset-2"
          style={{ color: "var(--text-muted)" }}
        >
          Privacy Policy
        </Link>
        .
      </p>
    </AuthFrame>
  );
}
