import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Lazy admin client. Instantiating at module scope breaks Vercel's
// "Collecting page data" build step whenever SUPABASE_SERVICE_ROLE_KEY
// is absent from the build env (e.g. scoped to Production only, or
// temporarily unset during key rotation). A Proxy defers creation until
// the first property access — so the module is safe to import at build
// time, and a missing env var fails at runtime with a clear message
// instead of a cryptic "supabaseKey is required" from deep inside the
// supabase-js internals.
let cached: SupabaseClient | null = null;

function getAdminClient(): SupabaseClient {
  if (cached) return cached;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Supabase admin client unavailable: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must both be set."
    );
  }
  cached = createClient(url, key);
  return cached;
}

export const supabase = new Proxy({} as SupabaseClient, {
  get(_target, prop, receiver) {
    return Reflect.get(getAdminClient(), prop, receiver);
  },
});
