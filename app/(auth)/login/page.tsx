"use client";

import { useState } from "react";
import { Turnstile } from "@marsidev/react-turnstile";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Loader2, Lock } from "lucide-react";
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

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaKey, setCaptchaKey] = useState(0);
  const supabase = createSupabaseBrowserClient();
  const resetSuccess =
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("reset") === "1";

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (TURNSTILE_SITE_KEY && !captchaToken) {
      setError("Please complete the captcha");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
      ...(captchaToken ? { options: { captchaToken } } : {}),
    });

    if (error) {
      setError(error.message);
      setCaptchaToken(null);
      setCaptchaKey((k) => k + 1);
      setLoading(false);
      return;
    }

    window.location.href = "/dashboard";
  };

  const handleGoogleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/callback` },
    });
    if (error) setError(error.message);
  };

  return (
    <AuthFrame
      eyebrow="Welcome back, advocate"
      headline={
        <>
          The brief is read.
          <br />
          <span className="italic-serif" style={{ color: "var(--accent-c)" }}>
            The pen awaits.
          </span>
        </>
      }
      subheadline="Pick up where you left off. Your drafts, reviews, and templates are exactly as you filed them — encrypted end-to-end and never touched by a training set."
    >
      <h2 className="font-display" style={{ fontSize: 32, marginBottom: 6 }}>
        Sign in
      </h2>
      <p className="mb-8" style={{ fontSize: 14, color: "var(--text-muted)" }}>
        Or{" "}
        <Link
          href="/signup"
          className="underline underline-offset-2"
          style={{ color: "var(--accent-c)" }}
        >
          start a 14-day trial
        </Link>
        .
      </p>

      {resetSuccess && !error && (
        <AuthBanner tone="success">
          Password updated. Sign in with your new password.
        </AuthBanner>
      )}
      {error && <AuthBanner tone="error">{error}</AuthBanner>}

      <form onSubmit={handleLogin} className="flex flex-col gap-4">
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
          <div className="flex items-baseline justify-between mb-1.5">
            <FieldLabel>Password</FieldLabel>
            <Link
              href="/forgot-password"
              className="text-xs"
              style={{ color: "var(--accent-c)" }}
            >
              Forgot?
            </Link>
          </div>
          <PasswordInput
            value={password}
            onChange={setPassword}
            show={showPassword}
            onToggleShow={() => setShowPassword((s) => !s)}
            placeholder="••••••••"
            autoComplete="current-password"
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
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Sign in"}
        </PrimaryButton>
      </form>

      <AuthDivider label="or" />

      <GoogleButton onClick={handleGoogleLogin} />

      <div
        className="mt-8 flex items-start gap-2.5"
        style={{
          padding: 14,
          border: "1px solid var(--border)",
          borderRadius: 4,
          background: "var(--bg-elev-1)",
        }}
      >
        <Lock
          className="h-4 w-4 mt-0.5 flex-shrink-0"
          style={{ color: "var(--text-muted)" }}
        />
        <div
          style={{ fontSize: 12.5, color: "var(--text-muted)", lineHeight: 1.5 }}
        >
          Your session is protected by Cloudflare Turnstile. ParaLAI never stores
          plaintext passwords or trains models on your documents.
        </div>
      </div>
    </AuthFrame>
  );
}
