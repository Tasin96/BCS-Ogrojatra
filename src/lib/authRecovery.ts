export const RECOVERY_SESSION_KEY = 'bcs_ogrojatra_recovery_active';

/**
 * Pure URL detector for Supabase password-recovery redirects.
 * Covers:
 * - Implicit hash redirects: `#access_token=...&type=recovery`
 * - Query param redirects:   `?type=recovery` or `?flow=recovery` (PKCE code exchange)
 * Explicitly ignores error redirects (`error=` / `error_code=`) so expired links
 * show an actionable error instead of trapping the user in recovery mode.
 */
export function parseRecoveryUrlError(search: string, hash: string): string | null {
  const searchParams = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const hashParams = new URLSearchParams(hash.startsWith('#') ? hash.slice(1) : hash);
  return (
    searchParams.get('error_description') ||
    hashParams.get('error_description') ||
    searchParams.get('error_code') ||
    hashParams.get('error_code') ||
    searchParams.get('error') ||
    hashParams.get('error') ||
    null
  );
}

export function isRecoveryUrl(search: string, hash: string): boolean {
  if (parseRecoveryUrlError(search, hash)) {
    return false;
  }
  const searchParams = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const hashParams = new URLSearchParams(hash.startsWith('#') ? hash.slice(1) : hash);

  return (
    hashParams.get('type') === 'recovery' ||
    searchParams.get('type') === 'recovery' ||
    searchParams.get('flow') === 'recovery'
  );
}

/**
 * Captures recovery state synchronously BEFORE supabase-js parses and strips URL hash/code.
 * Persists in sessionStorage so accidental refresh stays on the reset-password screen.
 */
export function captureInitialRecoveryState(): { isRecovery: boolean; urlError: string | null } {
  if (typeof window === 'undefined') {
    return { isRecovery: false, urlError: null };
  }

  const urlError = parseRecoveryUrlError(window.location.search, window.location.hash);
  if (urlError) {
    clearRecoveryFlag();
    return { isRecovery: false, urlError };
  }

  if (isRecoveryUrl(window.location.search, window.location.hash)) {
    setRecoveryFlag();
    return { isRecovery: true, urlError: null };
  }

  try {
    return {
      isRecovery: window.sessionStorage.getItem(RECOVERY_SESSION_KEY) === '1',
      urlError: null,
    };
  } catch {
    return { isRecovery: false, urlError: null };
  }
}

export function setRecoveryFlag(): void {
  try {
    window.sessionStorage.setItem(RECOVERY_SESSION_KEY, '1');
  } catch {
    // Ignore storage access errors in restricted WebViews.
  }
}

export function clearRecoveryFlag(): void {
  try {
    window.sessionStorage.removeItem(RECOVERY_SESSION_KEY);
  } catch {
    // Ignore storage access errors in restricted WebViews.
  }
}
