import { describe, expect, it } from 'vitest';
import { SESSION_PROBLEM, hasAuthenticator, sessionProblem, trustedSession } from './session.js';

const token = (claims: object) => `x.${btoa(JSON.stringify(claims)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')}.y`;
const password = token({ aal: 'aal1', amr: [{ method: 'password', timestamp: 1 }] });
const sso = token({ aal: 'aal1', amr: [{ method: 'otp', timestamp: 1 }] });
const code = token({ aal: 'aal2', amr: [{ method: 'totp', timestamp: 2 }, { method: 'password', timestamp: 1 }] });

describe('two-step verification outside the Intranet', () => {
  it('trusts a session confirmed by a code or opened from the Intranet, not a password alone', () => {
    expect(trustedSession(code)).toBe(true);
    expect(trustedSession(sso)).toBe(true);
    expect(trustedSession(password)).toBe(false);
    expect(trustedSession('not-a-token')).toBe(false);
  });
  it('refuses a password session of an administrator or of someone with an authenticator', () => {
    expect(sessionProblem('admin', false, password)).toBe(SESSION_PROBLEM);
    expect(sessionProblem('user', true, password)).toBe(SESSION_PROBLEM);
    expect(sessionProblem('admin', false, sso)).toBeNull();
    expect(sessionProblem('admin', true, code)).toBeNull();
  });
  it('leaves everyone else as before', () => {
    expect(sessionProblem('user', false, password)).toBeNull();
  });
  it('counts only verified authenticators', () => {
    expect(hasAuthenticator({ factors: [{ status: 'unverified' }] })).toBe(false);
    expect(hasAuthenticator({ factors: [{ status: 'verified' }] })).toBe(true);
    expect(hasAuthenticator({})).toBe(false);
  });
});
