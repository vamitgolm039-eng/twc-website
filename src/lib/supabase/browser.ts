"use client";
import { createBrowserClient } from "@supabase/ssr";

// Browser client with the public anon key. Row Level Security decides what it can read/write.
export function getSupabaseBrowser() {
  return createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
}
