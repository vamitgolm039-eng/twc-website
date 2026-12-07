import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = () => process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = () => process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseConfigured = () => Boolean(url() && anon());

/** Signed-in staff client (reads the session cookie). Row Level Security applies to every query. */
export async function getSupabaseServer(): Promise<SupabaseClient> {
  const store = await cookies();
  return createServerClient(url()!, anon()!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Called from a Server Component: the proxy refreshes the session instead.
        }
      },
    },
  });
}

/** Anonymous client for public pages: no cookies, so pages stay static. Sees only published rows. */
let publicClient: SupabaseClient | null = null;
export function getSupabasePublic(): SupabaseClient | null {
  if (!supabaseConfigured()) return null;
  publicClient ??= createClient(url()!, anon()!, { auth: { persistSession: false, autoRefreshToken: false } });
  return publicClient;
}
