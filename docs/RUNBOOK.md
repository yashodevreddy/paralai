# ParaLAI Operations Runbook

Last updated: 2026-04-16

Single source of truth for incident response, backups, and key rotation. Everyone who deploys ParaLAI must read this end-to-end before touching production.

---

## Quick reference

| Thing                          | Where                                                                 |
| ------------------------------ | --------------------------------------------------------------------- |
| Production URL                 | TBD (set `NEXT_PUBLIC_SITE_URL`)                                      |
| Hosting                        | Vercel — project "paralai"                                            |
| Database + Auth                | Supabase — region `ap-southeast-1` (Singapore)                        |
| AI provider                    | Anthropic Claude (claude-sonnet-4-6 / claude-haiku-4-5)               |
| Error tracking                 | Sentry — org `paralai-in`, project `javascript-nextjs`                |
| Transactional email            | Resend                                                                |
| Bot protection                 | Cloudflare Turnstile (configured inside Supabase Auth)                |
| Liveness probe                 | `GET /api/health` (200 = app + DB ok, 503 = DB unreachable)           |

---

## Backups

### What Supabase backs up automatically
- **Daily snapshots, 7-day retention** on Pro tier (current plan). PITR is available as a $100/mo add-on but is not enabled — worst-case we can restore to the previous nightly snapshot.
- All user data lives in Supabase (Postgres). We have no other stateful system. If the Supabase project is healthy, our data is safe.

### What we back up manually
- Nothing on a schedule right now. Rationale: daily snapshots are sufficient for a pre-revenue closed beta where the worst case is asking affected users to regenerate a day of drafts.

### TODO: Enable PITR when first paying firm signs
- **Trigger:** contractual obligation to minimize data loss on restore.
- **Steps:** bump compute to Small ($15/mo, ~$5 net after Pro credit) → enable PITR add-on at $100/mo for 7-day retention.
- **Update this section** to document PITR as the primary restore path once enabled.

### How to restore
1. Log into [supabase.com/dashboard](https://supabase.com/dashboard) → project → **Database** → **Backups**.
2. Pick the backup or PITR timestamp. Click **Restore**.
3. Supabase creates a new project with the restored state. It does **not** overwrite the live project — we choose when to cut over.
4. Update `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in Vercel → redeploy.
5. Run test suites (`npx tsx scripts/run-e2e-tests.ts`) against the new DB before announcing recovery.

### Test the restore (do this quarterly)
- Restore yesterday's snapshot to a scratch project.
- Verify row counts on `documents`, `templates`, `usage_log`, `auth.users`.
- Throw the scratch project away.
- Log the date + outcome in `docs/restore-drills.md` (create the file on first drill).

**Next drill due:** 2026-07-16

---

## Incident response

### App is down (Vercel shows errors)
1. Check `/api/health` — if 503, skip to **DB is down**.
2. Check Vercel deployments tab — roll back to last known-good deploy (`Promote to Production` on the previous successful build).
3. Check Sentry for an error spike — 5xx rate, unique issue count.
4. If rollback fixed it, open a bug in the failing PR. Do not re-promote until root cause is found.

### DB is down (Supabase unreachable)
1. Check [status.supabase.com](https://status.supabase.com) for regional incidents.
2. If Supabase-side incident: post a banner (or disable signup via feature flag when we build one) and wait. The rate limiter fails open, so the app will mostly work for read-only — writes will error.
3. If project-specific: check Supabase dashboard for storage/usage limits, paused-project state, password reset required on service role key.
4. If data loss is possible, initiate **restore** (above).

### AI costs are spiking (Anthropic spend alert)
1. Check Sentry + Vercel logs for a single user hitting `/api/extract`, `/api/generate`, `/api/edit`, `/api/chat` repeatedly.
2. The daily token cap (`DAILY_TOKEN_LIMIT_PER_USER`, default 500k) should stop any single user. If a whole cohort is burning through caps, raise the cap or lower it depending on root cause.
3. Rotate the Anthropic key if you suspect a leak — see **Key rotation** below.
4. If abuse is bot-driven, confirm Turnstile is enforcing on signup + login inside the Supabase dashboard (**Authentication → Settings → CAPTCHA protection**).

### Rate limiter is broken
- It fails open. Request-throughput risk during an outage is accepted — see comment in `lib/rate-limit.ts`.
- Root-cause: check for Supabase RPC `rate_limit_increment` or `rate_limit` table issues in Supabase SQL editor.

### Email delivery is broken
- `lib/email.ts` returns `{ ok: false, error: "resend_not_configured" }` when `RESEND_API_KEY` is missing — confirm it's set in Vercel prod env.
- Check Resend dashboard → **Logs** for bounces or delivery failures.
- Password reset and account deletion confirmation are the flows that must work. Signup welcome email is nice-to-have.

---

## Key rotation

Rotate immediately if a key leaks (committed to git, pasted in support chat, etc). Rotate on a schedule every 90 days otherwise.

### Anthropic API key
1. [console.anthropic.com](https://console.anthropic.com) → **API Keys** → create new key.
2. Paste new key into Vercel → **Settings** → **Environment Variables** → `ANTHROPIC_API_KEY` → Production.
3. Redeploy (Vercel auto-redeploys on env change, but confirm).
4. Delete the old key in Anthropic dashboard.

### Supabase service role key
1. Supabase dashboard → **Project Settings** → **API** → **Reset service_role key**.
2. Update `SUPABASE_SERVICE_ROLE_KEY` in Vercel → redeploy.
3. Anything using the old key (local dev on other machines, CI) will 401 until updated.

### Supabase anon key
- Rotates together with service role on reset. Update `NEXT_PUBLIC_SUPABASE_ANON_KEY` the same way.

### Resend API key
1. [resend.com/api-keys](https://resend.com/api-keys) → delete old, create new.
2. Update `RESEND_API_KEY` in Vercel → redeploy.

### Cloudflare Turnstile keys
1. Cloudflare dashboard → **Turnstile** → **Manage** → **Rotate keys**.
2. Update `NEXT_PUBLIC_TURNSTILE_SITE_KEY` in Vercel.
3. Update the **secret key** inside Supabase dashboard → **Authentication** → **Settings** → **CAPTCHA protection** (Supabase verifies server-side, not us).
4. Redeploy.

### Sentry auth token
- Used only at build time for source map uploads. Rotating does not break prod.
- [sentry.io](https://sentry.io) → **Settings** → **Developer Settings** → **Auth Tokens** → delete + recreate with `project:releases` scope.
- Update `SENTRY_AUTH_TOKEN` in Vercel → next build picks it up.

---

## Monitoring + alerting

- **Sentry**: captures exceptions from client, server, and edge runtimes. Alert rules: 10 new issues/hr, any 500-level API error for more than 5 min.
- **Vercel Analytics**: basic request volume. Enable Web Analytics and Speed Insights at launch.
- **Supabase**: email alerts for 80% of disk / egress quota. Configure under **Reports → Alerts**.
- **Anthropic**: set a daily spend cap in the Anthropic dashboard as a hard backstop against the per-user `DAILY_TOKEN_LIMIT_PER_USER` failing.

---

## Contacts

Yashodev Annareddy — owner, primary oncall.

Add secondary oncall + support email here once team grows past one.
