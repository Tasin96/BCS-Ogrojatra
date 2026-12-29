import { getSupabaseClient } from '../../lib/supabase';
import { SupabaseDashboardRepository } from './supabaseRepository';
import type { DashboardRepository } from './types';

/**
 * Fail-closed repository factory: strictly requires configured Supabase client.
 * Never falls back silently to demo or fake data.
 */
export function createDashboardRepository(): DashboardRepository {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Supabase configuration missing. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.');
  }
  return new SupabaseDashboardRepository(client);
}
