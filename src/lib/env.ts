/**
 * Safe runtime configuration for client-side Supabase access.
 * Only public/publishable keys are ever read in the browser bundle.
 */
export interface AppEnv {
  supabaseUrl: string | null;
  supabaseKey: string | null;
  isSupabaseConfigured: boolean;
}

function cleanEnvValue(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.includes('YOUR_PROJECT_REF') || trimmed.includes('YOUR_SUPABASE_')) {
    return null;
  }
  return trimmed;
}

export function getAppEnv(): AppEnv {
  const supabaseUrl = cleanEnvValue(import.meta.env.VITE_SUPABASE_URL);
  const supabaseKey =
    cleanEnvValue(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY) ??
    cleanEnvValue(import.meta.env.VITE_SUPABASE_ANON_KEY);

  return {
    supabaseUrl,
    supabaseKey,
    isSupabaseConfigured: Boolean(supabaseUrl && supabaseKey),
  };
}
