import { getSupabaseClient } from '../../lib/supabase';
import { LocalDemoRepository } from './localDemoRepository';
import { SupabaseDashboardRepository } from './supabaseRepository';
import type { DashboardRepository } from './types';

const demoRepoInstance = new LocalDemoRepository();

export function createDashboardRepository(isDemoSession: boolean): DashboardRepository {
  if (isDemoSession) {
    return demoRepoInstance;
  }
  const client = getSupabaseClient();
  if (!client) {
    return demoRepoInstance;
  }
  return new SupabaseDashboardRepository(client);
}
