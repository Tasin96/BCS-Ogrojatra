import { afterEach, describe, expect, it } from 'vitest';
import {
  captureInitialRecoveryState,
  clearRecoveryFlag,
  isRecoveryUrl,
  parseRecoveryUrlError,
  RECOVERY_SESSION_KEY,
  setRecoveryFlag,
} from '../lib/authRecovery';

afterEach(() => {
  clearRecoveryFlag();
  window.history.replaceState({}, '', '/');
});

describe('Password recovery URL detection & persistence', () => {
  it('detects implicit hash recovery links (#access_token=...&type=recovery)', () => {
    expect(isRecoveryUrl('', '#access_token=abc&refresh_token=def&type=recovery')).toBe(true);
    expect(isRecoveryUrl('', '#type=recovery')).toBe(true);
  });

  it('detects PKCE query recovery links (?flow=recovery&code=...)', () => {
    expect(isRecoveryUrl('?flow=recovery&code=xyz123', '')).toBe(true);
    expect(isRecoveryUrl('?type=recovery&token_hash=abc', '')).toBe(true);
  });

  it('does NOT trigger recovery on normal login, signup, or expired error links', () => {
    expect(isRecoveryUrl('', '')).toBe(false);
    expect(isRecoveryUrl('', '#access_token=abc&type=signup')).toBe(false);
    expect(isRecoveryUrl('?flow=recovery&error=access_denied&error_code=otp_expired', '')).toBe(false);
    expect(isRecoveryUrl('', '#error=access_denied&error_description=Email+link+is+invalid')).toBe(false);
    expect(
      parseRecoveryUrlError('', '#error=access_denied&error_description=Email+link+is+invalid'),
    ).toBe('Email link is invalid');
  });

  it('persists recovery intent in sessionStorage across refreshes and clears cleanly', () => {
    setRecoveryFlag();
    expect(window.sessionStorage.getItem(RECOVERY_SESSION_KEY)).toBe('1');
    expect(captureInitialRecoveryState()).toEqual({ isRecovery: true, urlError: null });
    clearRecoveryFlag();
    expect(captureInitialRecoveryState()).toEqual({ isRecovery: false, urlError: null });
  });

  it('clears persisted recovery flag when an expired error link is opened', () => {
    setRecoveryFlag();
    window.history.replaceState({}, '', '/auth?error=access_denied&error_code=otp_expired');
    const state = captureInitialRecoveryState();
    expect(state.isRecovery).toBe(false);
    expect(state.urlError).toBe('otp_expired');
    expect(window.sessionStorage.getItem(RECOVERY_SESSION_KEY)).toBeNull();
  });
});
