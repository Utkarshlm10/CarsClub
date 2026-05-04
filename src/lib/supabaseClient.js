import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/**
 * Returns true only when both env vars are present and non-empty.
 * Used by cloudStorage.js to gate all Supabase calls.
 */
export const isSupabaseReady =
  typeof supabaseUrl === "string" &&
  supabaseUrl.trim().startsWith("https://") &&
  typeof supabaseAnonKey === "string" &&
  supabaseAnonKey.trim().length > 0;

/**
 * Supabase client instance.
 * Will be `null` when env vars are missing so the rest of the app
 * can keep running on localStorage alone.
 */
export const supabase = isSupabaseReady
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
