import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Without keys (e.g. a fresh clone with no .env.local) the site still renders,
// just with no data — so nobody gets a blank white page.
export const supabase = url && anonKey
  ? createClient(url, anonKey, { auth: { flowType: "pkce", persistSession: true, detectSessionInUrl: true } })
  : null;

if (!supabase) {
  console.warn("[berille] Supabase is not configured: add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local");
}
