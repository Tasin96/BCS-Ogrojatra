import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { User } from '@supabase/supabase-js';
import type { Language, UserProfile, UserRole } from '../types/domain';
import { getSupabaseClient } from '../lib/supabase';
import { getAppEnv } from '../lib/env';
import { createDashboardRepository } from '../data/repositories';
import type { UpdateProfileInput } from '../data/repositories/types';
import { clearAllOfflineData } from '../data/offline/indexedDb';
import {
  captureInitialRecoveryState,
  clearRecoveryFlag,
  setRecoveryFlag,
} from '../lib/authRecovery';

// Capture URL recovery marker synchronously at module load before supabase-js strips #hash / ?code
const BOOT_RECOVERY = captureInitialRecoveryState();

const LEGACY_KEYS = [
  'bcs_ogrojatra_demo_session',
  'bcs_ogrojatra_demo_profile_v1',
  'bcs_ogrojatra_demo_tasks_v1',
  'bcs_ogrojatra_platform_state_v1',
];

function scrubLegacyDemoStorage() {
  try {
    for (const key of LEGACY_KEYS) {
      localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage access errors in restricted webviews.
  }
}

interface AuthResult {
  errorMessageKey?: 'auth.supabaseMissingErr' | 'auth.invalidCreds';
  errorText?: string;
}

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  isSupabaseConfigured: boolean;
  isPasswordRecovery: boolean;
  recoveryUrlError: string | null;
  clearRecoveryUrlError: () => void;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (params: {
    fullName: string;
    email: string;
    password: string;
    targetBcsLabel: string;
    preferredLanguage: Language;
  }) => Promise<AuthResult>;
  requestPasswordReset: (email: string) => Promise<AuthResult>;
  completePasswordRecovery: (newPassword: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  updateProfile: (input: UpdateProfileInput) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function fetchSupabaseProfile(authUser: User): Promise<UserProfile> {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Supabase client unavailable');
  }

  const { data, error } = await client
    .from('profiles')
    .select('id, full_name, role, preferred_language, target_bcs_label, target_exam_date, updated_at')
    .eq('id', authUser.id)
    .maybeSingle();

  if (error) {
    throw new Error(`Profile lookup failed: ${error.message}`);
  }

  const row = data as Record<string, unknown> | null;
  const roleValue = row?.role;
  const role: UserRole =
    roleValue === 'admin' || roleValue === 'editor' ? roleValue : 'learner';

  return {
    id: authUser.id,
    email: authUser.email ?? '',
    fullName: String(row?.full_name ?? ''),
    role,
    preferredLanguage: row?.preferred_language === 'en' ? 'en' : 'bn',
    targetBcsLabel: String(row?.target_bcs_label ?? ''),
    targetExamDate: row?.target_exam_date ? String(row.target_exam_date) : null,
    updatedAt: String(row?.updated_at ?? new Date().toISOString()),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState<boolean>(() => {
    const fresh = captureInitialRecoveryState();
    return BOOT_RECOVERY.isRecovery || fresh.isRecovery;
  });
  const [recoveryUrlError, setRecoveryUrlError] = useState<string | null>(
    () => BOOT_RECOVERY.urlError,
  );
  const isSupabaseConfigured = useMemo(() => getAppEnv().isSupabaseConfigured, []);

  const clearRecoveryUrlError = useCallback(() => {
    setRecoveryUrlError(null);
  }, []);

  useEffect(() => {
    scrubLegacyDemoStorage();
    let active = true;
    const client = getSupabaseClient();

    async function bootstrap() {
      if (!client) {
        if (active) setLoading(false);
        return;
      }

      try {
        const { data } = await client.auth.getSession();
        if (data.session?.user && active) {
          const profile = await fetchSupabaseProfile(data.session.user);
          if (active) setUser(profile);
        }
      } catch {
        // Fail closed to unauthenticated screen
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    void bootstrap();

    if (!client) return () => { active = false; };

    const { data: subscription } = client.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        clearRecoveryFlag();
        setUser(null);
        setIsPasswordRecovery(false);
        return;
      }
      if (event === 'PASSWORD_RECOVERY') {
        setRecoveryFlag();
        setIsPasswordRecovery(true);
        if (session?.user) {
          void fetchSupabaseProfile(session.user)
            .then((profile) => {
              if (active) setUser(profile);
            })
            .catch(() => {
              // Recovery session itself is still valid for updateUser({ password })
            });
        }
        return;
      }
      if (
        session?.user &&
        (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED')
      ) {
        void fetchSupabaseProfile(session.user)
          .then((profile) => {
            if (active) setUser(profile);
          })
          .catch(() => {
            // Keep existing session state on transient refresh hiccup
          });
      }
    });

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    const client = getSupabaseClient();
    if (!client) {
      return { errorMessageKey: 'auth.supabaseMissingErr' };
    }

    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      return { errorMessageKey: 'auth.invalidCreds' };
    }

    try {
      const profile = await fetchSupabaseProfile(data.user);
      clearRecoveryFlag();
      setIsPasswordRecovery(false);
      setUser(profile);
      return {};
    } catch (err) {
      return { errorText: err instanceof Error ? err.message : 'Sign-in failed' };
    }
  }, []);

  const signUp = useCallback(
    async ({
      fullName,
      email,
      password,
      targetBcsLabel,
      preferredLanguage,
    }: {
      fullName: string;
      email: string;
      password: string;
      targetBcsLabel: string;
      preferredLanguage: Language;
    }): Promise<AuthResult> => {
      const client = getSupabaseClient();
      if (!client) {
        return { errorMessageKey: 'auth.supabaseMissingErr' };
      }
      const { data, error } = await client.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth`,
          data: {
            full_name: fullName,
            target_bcs_label: targetBcsLabel,
            preferred_language: preferredLanguage,
          },
        },
      });
      if (error) {
        return { errorText: error.message };
      }
      if (data.session?.user) {
        try {
          const profile = await fetchSupabaseProfile(data.session.user);
          setUser(profile);
        } catch (err) {
          return { errorText: err instanceof Error ? err.message : 'Profile fetch failed' };
        }
      }
      return {};
    },
    [],
  );

  const requestPasswordReset = useCallback(async (email: string): Promise<AuthResult> => {
    const client = getSupabaseClient();
    if (!client) {
      return { errorMessageKey: 'auth.supabaseMissingErr' };
    }
    const redirectTo = `${window.location.origin}/auth?flow=recovery`;
    const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo });
    if (error) {
      return { errorText: error.message };
    }
    return {};
  }, []);

  const completePasswordRecovery = useCallback(async (newPassword: string): Promise<AuthResult> => {
    const client = getSupabaseClient();
    if (!client) {
      return { errorMessageKey: 'auth.supabaseMissingErr' };
    }
    const { error } = await client.auth.updateUser({ password: newPassword });
    if (error) {
      return { errorText: error.message };
    }
    clearRecoveryFlag();
    setIsPasswordRecovery(false);
    if (typeof window !== 'undefined') {
      window.history.replaceState({}, '', '/auth');
    }
    const { data } = await client.auth.getUser();
    if (data.user) {
      const profile = await fetchSupabaseProfile(data.user);
      setUser(profile);
    }
    return {};
  }, []);

  const signOut = useCallback(async () => {
    const client = getSupabaseClient();
    clearRecoveryFlag();
    try {
      if (user) {
        localStorage.removeItem(`bcs_ogrojatra_user_${user.id}_v2`);
        localStorage.removeItem(`bcs_ogrojatra_guideline_checklist_${user.id}_v1`);
        localStorage.removeItem(`bcs_ogrojatra_pomodoro_count_${user.id}`);
        localStorage.removeItem(`bcs_ogrojatra_pomodoro_daily_${user.id}_v1`);
      }
      localStorage.removeItem('bcs_ogrojatra_pomodoro_count');
      localStorage.removeItem('bcs_ogrojatra_pomodoro_daily_v1');
      await clearAllOfflineData();
    } catch {
      // Best-effort cleanup
    }
    if (client) {
      await client.auth.signOut();
    }
    setIsPasswordRecovery(false);
    setUser(null);
  }, [user]);

  const updateProfile = useCallback(
    async (input: UpdateProfileInput) => {
      if (!user) return;
      const repo = createDashboardRepository();
      const patch = await repo.updateProfile(user.id, input);
      setUser((prev) => (prev ? { ...prev, ...patch } : prev));
    },
    [user],
  );

  const value = useMemo(
    () => ({
      user,
      loading,
      isSupabaseConfigured,
      isPasswordRecovery,
      recoveryUrlError,
      clearRecoveryUrlError,
      signIn,
      signUp,
      requestPasswordReset,
      completePasswordRecovery,
      signOut,
      updateProfile,
    }),
    [
      user,
      loading,
      isSupabaseConfigured,
      isPasswordRecovery,
      recoveryUrlError,
      clearRecoveryUrlError,
      signIn,
      signUp,
      requestPasswordReset,
      completePasswordRecovery,
      signOut,
      updateProfile,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
