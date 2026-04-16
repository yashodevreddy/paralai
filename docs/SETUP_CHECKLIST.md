# Manual Setup Checklist — Things Only You Can Do

Everything in this list requires a human with account access. Code work is done; this is the dashboard/console work that has to happen before inviting paying firms.

Check items off as you complete them.

---

## 1 · Transactional email (Resend) — blocks password reset + goodbye email

- [ ] Sign up at [resend.com](https://resend.com) (free tier: 3k emails/month, plenty for launch).
- [ ] Verify sending domain (`paralai.in` or whichever you buy). Add the DNS records Resend gives you. DKIM + SPF + DMARC — all three.
- [ ] Create API key at [resend.com/api-keys](https://resend.com/api-keys) with full access.
- [ ] Paste into Vercel → Project → Settings → Environment Variables:
  - `RESEND_API_KEY` = `re_xxx...`
  - `EMAIL_FROM` = `ParaLAI <no-reply@paralai.in>` (must match verified domain)
- [ ] Locally: add the same values to `.env.local` and test account deletion to confirm the goodbye email arrives.

**Why blocking:** Without Resend the password reset flow falls back to Supabase's ugly default email, and account deletion sends no confirmation. Users will panic.

---

## 2 · Bot protection (Cloudflare Turnstile) — blocks signup abuse

- [ ] Create a Cloudflare account if you don't have one.
- [ ] Go to **Turnstile** → **Add site** → enter `paralai.in` + any staging domains (`*.vercel.app` for preview).
- [ ] Widget mode: **Managed** (lets Cloudflare decide when to show a challenge).
- [ ] Copy the **Site Key** and **Secret Key**.
- [ ] In Vercel env vars:
  - `NEXT_PUBLIC_TURNSTILE_SITE_KEY` = `0x4AA...`
  - `TURNSTILE_SECRET_KEY` = `0x4AA...` (documentation only — the app doesn't read this; Supabase does)
- [ ] **Important:** paste the Secret Key into Supabase → **Authentication** → **Settings** → **Bot and Abuse Protection** → **Turnstile**. Select "Turnstile by Cloudflare" as the provider. Supabase verifies the captcha server-side on every signup/login/password-reset.
- [ ] Locally: add `NEXT_PUBLIC_TURNSTILE_SITE_KEY` to `.env.local` and test signup renders the widget.

**Why blocking:** One signup bot running overnight = Anthropic bill disaster.

---

## 3 · Google OAuth — optional but recommended (lawyers love SSO)

Signup and login already show a "Continue with Google" button. It will 400 until you configure the provider.

- [ ] Go to [Google Cloud Console](https://console.cloud.google.com) → create a project "ParaLAI".
- [ ] **APIs & Services** → **OAuth consent screen** → External → fill app name, logo, support email, privacy policy URL (`paralai.in/privacy`), terms URL (`paralai.in/terms`).
- [ ] Publish the consent screen (stay in Testing mode if you only want invited users for now).
- [ ] **Credentials** → **Create OAuth client ID** → Web application.
  - Authorized redirect URIs: `https://<your-supabase-ref>.supabase.co/auth/v1/callback` (Supabase shows this exact URL in step 4 below).
- [ ] Copy **Client ID** and **Client Secret**.
- [ ] Supabase → **Authentication** → **Providers** → **Google** → enable, paste Client ID + Secret. Save.

**Why optional:** email/password already works. But enterprise buyers expect SSO.

---

## 4 · Supabase — redirect URLs + email templates

- [ ] Supabase → **Authentication** → **URL Configuration**:
  - **Site URL** = production URL (e.g. `https://paralai.in`)
  - **Redirect URLs** — add all of:
    - `http://localhost:3000/callback`
    - `http://localhost:3000/reset-password`
    - `https://paralai.in/callback`
    - `https://paralai.in/reset-password`
    - `https://*.vercel.app/callback` (preview deploys)
- [ ] **Authentication** → **Email Templates** → customize these (Supabase's defaults work but look generic):
  - **Confirm signup** — welcome email
  - **Reset password** — link must point to `{{ .SiteURL }}/callback?next=/reset-password` (NOT the default)
  - **Magic link** — if you ever enable it
- [ ] **Database** → **Backups** → upgrade to Pro tier if you haven't (enables PITR, required for `docs/RUNBOOK.md` restore procedure).
- [ ] **SQL Editor** → paste and run `scripts/migrations/004_atomic_usage.sql`. This adds the `usage_increment()` function that `lib/usage.ts` now calls; without it, every Claude call will log a write error and the daily token cap won't update.

**Why blocking:** Password reset link will 404 if redirect URLs aren't allowlisted. Migration 004 blocks the spend cap from tracking usage.

---

## 5 · Vercel deployment

- [ ] Connect GitHub repo to Vercel — import the project.
- [ ] Set **Production Branch** = `main`. Preview deploys run on every PR automatically.
- [ ] Paste all env vars from `.env.example` into **Settings** → **Environment Variables** → Production + Preview:
  - `ANTHROPIC_API_KEY`
  - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
  - `SENTRY_DSN`, `NEXT_PUBLIC_SENTRY_DSN` (same value), `SENTRY_AUTH_TOKEN` (last one Production only)
  - `NEXT_PUBLIC_SITE_URL`
  - `DAILY_TOKEN_LIMIT_PER_USER`, `MAX_DOC_CHARS`
  - `RESEND_API_KEY`, `EMAIL_FROM`
  - `NEXT_PUBLIC_TURNSTILE_SITE_KEY`
- [ ] Confirm `vercel.json` is picked up (Framework: Next.js, Region: Mumbai bom1).
- [ ] After first deploy, verify `https://paralai.in/api/health` returns `{"status":"ok","db":"ok"}`.

---

## 6 · Domain + DNS

- [ ] Buy `paralai.in` (or your chosen domain).
- [ ] Point DNS to Vercel — add the A/CNAME records Vercel shows in **Settings** → **Domains**.
- [ ] Enable Vercel's automatic HTTPS (Let's Encrypt). Wait for certificate.
- [ ] Add the domain to the Supabase redirect URL list (step 4).
- [ ] Add Resend sending domain records to DNS (step 1).

---

## 7 · Sentry — error monitoring

- [ ] Confirm [sentry.io](https://sentry.io) project `javascript-nextjs` under org `paralai-in` exists (referenced in `next.config.js`). If not, create it.
- [ ] Create an auth token at **Settings** → **Developer Settings** → **Auth Tokens** with scope `project:releases`.
- [ ] Paste into Vercel env: `SENTRY_AUTH_TOKEN` (Production only).
- [ ] Configure alert rules in Sentry: 10 new issues/hr → email you; any 500-level API error sustained 5 min → email you.

---

## 8 · Legal entity (DEFERRED — T0.1)

Until the company is registered, `app/(public)/privacy/page.tsx` and `app/(public)/terms/page.tsx` still contain 11 `[TBD: ...]` placeholders.

- [ ] Register the company (you said "not registered yet").
- [ ] Fill in: legal entity name, registered office address, support email, grievance officer name + email, Supabase hosting region (`ap-southeast-1 (Singapore)`), jurisdiction city for disputes.
- [ ] Run `grep -r "\[TBD" app/\(public\)` — should return zero matches.

**Why blocking for paid users:** Can't legally collect money without accurate privacy + terms.

---

## 9 · Anthropic cost controls

- [ ] [console.anthropic.com](https://console.anthropic.com) → **Billing** → set a hard monthly spend cap. This is a backstop in case the per-user daily token cap in `lib/usage.ts` ever fails.
- [ ] Suggested cap for beta: $200/month — enough for ~40 active users at 500k tokens/day each, prevents catastrophic runaway.
- [ ] Enable **Email notifications** at 50% and 80% of the cap.

---

## 10 · First deploy verification (do in this order)

After steps 1–9 are done:

- [ ] Trigger a fresh Vercel production deploy (push to main).
- [ ] Open prod URL — should see login page.
- [ ] Sign up with a test email. Turnstile should render and block you if disabled.
- [ ] Check email for welcome/confirmation.
- [ ] Log in → dashboard loads.
- [ ] Upload a sample PDF (< 400k chars). Review screen shows risk analysis.
- [ ] Edit document → export to DOCX. File downloads.
- [ ] Settings → change display name → logout → login → name persisted.
- [ ] Request password reset → email arrives → reset works.
- [ ] Settings → delete account → goodbye email arrives → logged out.
- [ ] Run `npx tsx scripts/run-security-tests.ts` with `TEST_BASE_URL=https://paralai.in`. All 11 should pass.

If all ten of these work, you're ready to invite law firms.

---

## Still optional (Tier 2+, can wait)

- Stripe billing (needed only when you go paid — beta can be free)
- PostHog product analytics (nice for funnel data but not a launch blocker)
- MFA / TOTP (enterprise-grade security; add before first enterprise customer)
- CI hardening to run security tests against preview deploys
- Custom Sentry dashboards + per-tier rate limits

Listed in the roadmap plan for when the time comes.
