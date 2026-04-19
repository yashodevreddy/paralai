"use client";

import { useEffect, useState } from "react";
import { Turnstile } from "@marsidev/react-turnstile";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useAuth } from "@/components/auth-provider";
import DeleteAccountModal from "@/components/delete-account-modal";
import { Loader2, Mail, User as UserIcon, Building2, KeyRound, Trash2 } from "lucide-react";

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

export default function SettingsPage() {
  const { userProfile, loading: authLoading, signOut } = useAuth();
  const supabase = createSupabaseBrowserClient();

  const [name, setName] = useState("");
  const [firmName, setFirmName] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [pwSending, setPwSending] = useState(false);
  const [pwMsg, setPwMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [pwCaptchaToken, setPwCaptchaToken] = useState<string | null>(null);
  const [pwCaptchaKey, setPwCaptchaKey] = useState(0);

  const [deleteOpen, setDeleteOpen] = useState(false);

  useEffect(() => {
    if (userProfile) {
      setName(userProfile.name === "User" ? "" : userProfile.name);
      setFirmName(userProfile.firmName || "");
    }
  }, [userProfile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveMsg(null);
    setSaving(true);

    try {
      const res = await fetch("/api/account/update", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), firmName: firmName.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveMsg({ type: "err", text: data.error || "Failed to save" });
      } else {
        setSaveMsg({ type: "ok", text: "Profile updated." });
        // Ensure auth-provider picks up the new user_metadata on next read.
        await supabase.auth.refreshSession();
      }
    } catch {
      setSaveMsg({ type: "err", text: "Network error" });
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!userProfile?.email) return;
    setPwMsg(null);

    if (TURNSTILE_SITE_KEY && !pwCaptchaToken) {
      setPwMsg({ type: "err", text: "Please complete the captcha" });
      return;
    }

    setPwSending(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(userProfile.email, {
        redirectTo: `${window.location.origin}/callback?next=/reset-password`,
        ...(pwCaptchaToken ? { captchaToken: pwCaptchaToken } : {}),
      });
      if (error) {
        setPwMsg({ type: "err", text: error.message });
        setPwCaptchaToken(null);
        setPwCaptchaKey((k) => k + 1);
      } else {
        setPwMsg({ type: "ok", text: `Reset link sent to ${userProfile.email}.` });
        setPwCaptchaToken(null);
        setPwCaptchaKey((k) => k + 1);
      }
    } catch {
      setPwMsg({ type: "err", text: "Failed to send reset link" });
      setPwCaptchaToken(null);
      setPwCaptchaKey((k) => k + 1);
    } finally {
      setPwSending(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy dark:text-zinc-100">Settings</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
          Manage your profile, password, and account.
        </p>
      </div>

      {/* Profile card */}
      <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mb-4 flex items-center gap-2">
          <UserIcon className="h-4 w-4 text-slate-400 dark:text-zinc-500" />
          <h2 className="text-sm font-semibold text-navy dark:text-zinc-100">Profile</h2>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300">
              Display name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={120}
              required
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
              placeholder="Adv. Priya Sharma"
            />
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-zinc-300">
              <Building2 className="h-3.5 w-3.5" />
              Firm name <span className="font-normal text-slate-400 dark:text-zinc-500">(optional)</span>
            </label>
            <input
              type="text"
              value={firmName}
              onChange={(e) => setFirmName(e.target.value)}
              maxLength={120}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
              placeholder="Sharma & Associates"
            />
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-zinc-300">
              <Mail className="h-3.5 w-3.5" />
              Email
            </label>
            <input
              type="email"
              value={userProfile?.email || ""}
              disabled
              className="w-full cursor-not-allowed rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-slate-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-500"
            />
            <p className="mt-1 text-xs text-slate-400 dark:text-zinc-500">
              Email changes aren&apos;t supported yet. Contact support if you need one.
            </p>
          </div>

          {saveMsg && (
            <div
              className={`rounded-lg px-3 py-2 text-sm ${
                saveMsg.type === "ok"
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                  : "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300"
              }`}
            >
              {saveMsg.text}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-amber-600 disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save changes"}
          </button>
        </form>
      </section>

      {/* Password card */}
      <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mb-2 flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-slate-400 dark:text-zinc-500" />
          <h2 className="text-sm font-semibold text-navy dark:text-zinc-100">Password</h2>
        </div>
        <p className="mb-4 text-sm text-slate-500 dark:text-zinc-400">
          We&apos;ll send a reset link to your email. The link expires in 60 minutes.
        </p>

        {pwMsg && (
          <div
            className={`mb-3 rounded-lg px-3 py-2 text-sm ${
              pwMsg.type === "ok"
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                : "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300"
            }`}
          >
            {pwMsg.text}
          </div>
        )}

        {TURNSTILE_SITE_KEY && (
          <div className="mb-3">
            <Turnstile
              key={pwCaptchaKey}
              siteKey={TURNSTILE_SITE_KEY}
              onSuccess={setPwCaptchaToken}
              onError={() => setPwCaptchaToken(null)}
              onExpire={() => setPwCaptchaToken(null)}
              options={{ theme: "auto", size: "normal" }}
            />
          </div>
        )}

        <button
          onClick={handlePasswordReset}
          disabled={pwSending}
          className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-all hover:bg-stone-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          {pwSending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send password reset email"}
        </button>
      </section>

      {/* Danger zone */}
      <section className="rounded-2xl border border-red-200 bg-red-50/40 p-6 dark:border-red-900/50 dark:bg-red-950/20">
        <div className="mb-2 flex items-center gap-2">
          <Trash2 className="h-4 w-4 text-red-500 dark:text-red-400" />
          <h2 className="text-sm font-semibold text-red-700 dark:text-red-300">Delete account</h2>
        </div>
        <p className="mb-4 text-sm text-red-600/90 dark:text-red-300/80">
          Permanently delete your account and all documents, templates, and conversations. This cannot be undone.
        </p>
        <button
          onClick={() => setDeleteOpen(true)}
          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-red-700"
        >
          Delete my account
        </button>
      </section>

      <DeleteAccountModal
        isOpen={deleteOpen}
        userEmail={userProfile?.email || ""}
        onClose={() => setDeleteOpen(false)}
        onDeleted={async () => {
          await signOut();
          window.location.href = "/";
        }}
      />
    </div>
  );
}
