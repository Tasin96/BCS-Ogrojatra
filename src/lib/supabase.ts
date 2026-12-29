import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { getAppEnv } from './env';

let cachedClient: SupabaseClient | null | undefined;

/**
 * Returns a singleton Supabase client when configured, or null so callers
 * fail closed with an explicit configuration error rather than faking API calls.
 */
export function getSupabaseClient(): SupabaseClient | null {
  if (cachedClient !== undefined) {
    return cachedClient;
  }

  const env = getAppEnv();
  if (!env.isSupabaseConfigured || !env.supabaseUrl || !env.supabaseKey) {
    cachedClient = null;
    return null;
  }

  cachedClient = createClient(env.supabaseUrl, env.supabaseKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storageKey: 'bcs_ogrojatra_auth',
    },
  });

  return cachedClient;
}
