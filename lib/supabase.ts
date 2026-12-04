import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// null until the keys are in .env.local, so the app still runs without Supabase.
export const supabase: SupabaseClient | null =
  url && key ? createClient(url, key) : null;
