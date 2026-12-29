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
import { loadDemoProfile } from '../data/repositories/localDemoRepository';
import { createDashboardRepository } from '../data/repositories';
import type { UpdateProfileInput } from '../data/repositories/types';

const DEMO_SESSION_KEY = 'bcs_ogrojatra_demo_session';

interface AuthResult {
  errorMessageKey?: 'auth.supabaseMissingErr' | 'auth.invalidCreds';
  errorText?: string;
}

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  isSupabaseConfigured: boolean;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (params: {
    fullName: string;
    email: string;
    password: string;
    targetBcsLabel: string;
    preferredLanguage: Language;
  }) => Promise<AuthResult>;
  requestPasswordReset: (email: string) => Promise<AuthResult>;
  enterDemoMode: () => void;
  signOut: () => Promise<void>;
  updateProfile: (input: UpdateProfileInput) => Promise<void>;
  refreshDemoProfile: () => void;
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
    fullName: String(row?.full_name ?? authUser.user_metadata?.full_name ?? ''),
    role,
    preferredLanguage: row?.preferred_language === 'en' ? 'en' : 'bn',
    targetBcsLabel: String(row?.target_bcs_label ?? ''),
    targetExamDate: row?.target_exam_date ? String(row.target_exam_date) : null,
    isDemo: false,
    updatedAt: String(row?.updated_at ?? new Date().toISOString()),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const isSupabaseConfigured = useMemo(() => getAppEnv().isSupabaseConfigured, []);

  useEffect(() => {
    let active = true;
    const client = getSupabaseClient();

    async function bootstrap() {
      try {
        const hasDemoSession = localStorage.getItem(DEMO_SESSION_KEY) === 'true';
        if (hasDemoSession) {
          if (active) {
            setUser(loadDemoProfile());
            setLoading(false);
          }
          return;
        }
      } catch {
        // ignore storage errors
      }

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
        try {
          if (localStorage.getItem(DEMO_SESSION_KEY) === 'true') return;
        } catch {
          // ignore
        }
        setUser(null);
        return;
      }
      if (session?.user && (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED')) {
        void fetchSupabaseProfile(session.user)
          .then((profile) => {
            if (active) setUser(profile);
          })
          .catch(() => {
            // Avoid unhandled rejection on transient refresh failure; keep existing session state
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
    try {
      localStorage.removeItem(DEMO_SESSION_KEY);
    } catch {
      // ignore
    }

    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      return { errorMessageKey: 'auth.invalidCreds' };
    }

    try {
      const profile = await fetchSupabaseProfile(data.user);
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
          localStorage.removeItem(DEMO_SESSION_KEY);
        } catch {
          // ignore
        }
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
    const redirectTo = `${window.location.origin}/auth`;
    const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo });
    if (error) {
      return { errorText: error.message };
    }
    return {};
  }, []);

  const enterDemoMode = useCallback(() => {
    try {
      localStorage.setItem(DEMO_SESSION_KEY, 'true');
    } catch {
      // ignore
    }
    setUser(loadDemoProfile());
  }, []);

  const signOut = useCallback(async () => {
    try {
      localStorage.removeItem(DEMO_SESSION_KEY);
    } catch {
      // ignore
    }
    const client = getSupabaseClient();
    if (client && user && !user.isDemo) {
      await client.auth.signOut();
    }
    setUser(null);
  }, [user]);

  const updateProfile = useCallback(
    async (input: UpdateProfileInput) => {
      if (!user) return;
      const repo = createDashboardRepository(user.isDemo);
      const patch = await repo.updateProfile(user.id, input);
      setUser((prev) => (prev ? { ...prev, ...patch } : prev));
    },
    [user],
  );

  const refreshDemoProfile = useCallback(() => {
    setUser((prev) => (prev?.isDemo ? loadDemoProfile() : prev));
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isSupabaseConfigured,
      signIn,
      signUp,
      requestPasswordReset,
      enterDemoMode,
      signOut,
      updateProfile,
      refreshDemoProfile,
    }),
    [
      user,
      loading,
      isSupabaseConfigured,
      signIn,
      signUp,
      requestPasswordReset,
      enterDemoMode,
      signOut,
      updateProfile,
      refreshDemoProfile,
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
