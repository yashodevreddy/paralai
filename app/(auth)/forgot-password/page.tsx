"use client";

import { useState } from "react";
import { Turnstile } from "@marsidev/react-turnstile";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Scale, Loader2 } from "lucide-react";
import Link from "next/link";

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

    // Point the recovery link at /callback?next=/reset-password so the existing
    // code exchange logic establishes a session before the user sets a new password.
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/callback?next=/reset-password`,
      ...(captchaToken ? { captchaToken } : {}),
    });

    if (error) {
      setError(error.message);
      // Turnstile tokens are single-use — remount the widget so the next
      // attempt gets a fresh token instead of replaying the consumed one.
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
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mb-4 flex items-center justify-center gap-2">
            <Scale className="h-8 w-8 text-accent" />
            <span className="text-2xl font-bold text-navy dark:text-zinc-100">ParaLAI</span>
          </div>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mb-3 text-2xl">✓</div>
          <h2 className="mb-2 text-lg font-semibold text-navy dark:text-zinc-100">Check your email</h2>
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            If an account exists for <strong>{email}</strong>, we&apos;ve sent a link to reset
            your password. It expires in 60 minutes.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-block text-sm font-medium text-accent hover:underline dark:text-amber-400"
          >
            Back to login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md">
      <div className="mb-8 text-center">
        <div className="mb-4 flex items-center justify-center gap-2">
          <Scale className="h-8 w-8 text-accent" />
          <span className="text-2xl font-bold text-navy dark:text-zinc-100">ParaLAI</span>
        </div>
        <p className="text-slate-500 dark:text-zinc-400">Reset your password</p>
      </div>

      <div className="rounded-2xl border border-stone-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        {error && (
          <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">
            {error}
          </div>
        )}

        <p className="mb-4 text-sm text-slate-500 dark:text-zinc-400">
          Enter the email you signed up with. We&apos;ll send a link to set a new password.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-zinc-200">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-500"
              placeholder="you@lawfirm.com"
              required
            />
          </div>

          {TURNSTILE_SITE_KEY && (
            <div className="flex justify-center">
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

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-amber-600 disabled:opacity-50"
          >
            {loading ? <Loader2 className="mx-auto h-5 w-5 animate-spin" /> : "Send reset link"}
          </button>
        </form>
      </div>

      <p className="mt-6 text-center text-sm text-slate-500 dark:text-zinc-400">
        Remembered it?{" "}
        <Link href="/login" className="font-medium text-accent hover:underline dark:text-amber-400">
          Back to login
        </Link>
      </p>
    </div>
  );
}
