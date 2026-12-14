// Two-step verification outside the Intranet (13.12.2026, security audit, owner's decision; the same file in
// nutri_documentation, nutripartners and nutri_signatures). The Intranet requires a code from an authenticator app
// for administrators (nutri_hub shared/mfa.ts). This app accepts an administrator, or anyone with a verified
// authenticator, only with a session confirmed by a code (aal2) or opened by the Intranet's one-time link (amr
// "otp": the Intranet gives it only to an aal2 session). A password typed into this app's fallback form, or straight
// into Supabase, is not enough. The database checks the same in private.session_ok() (nutri_documentation db/schema.sql).

export const SESSION_PROBLEM = 'Administrators sign in through the Intranet, with the code from the authenticator app. Open the app from the Intranet.';

interface Claims {
  aal?: unknown;
  amr?: unknown;
}

/** The claims of a Supabase access token (read only after Supabase Auth has accepted the token). */
export function tokenClaims(token: string): Claims {
  const payload = token.split('.')[1];
  if (!payload) return {};
  try {
    const text = atob(payload.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(payload.length / 4) * 4, '='));
    const claims = JSON.parse(text) as unknown;
    return claims && typeof claims === 'object' ? (claims as Claims) : {};
  } catch {
    return {};
  }
}

/** A session confirmed by a code, or opened by a one-time link from the Intranet. */
export function trustedSession(token: string): boolean {
  const claims = tokenClaims(token);
  if (claims.aal === 'aal2') return true;
  const amr = Array.isArray(claims.amr) ? claims.amr : [];
  return amr.some((m) => m && typeof m === 'object' && ['otp', 'magiclink'].includes(String((m as { method?: unknown }).method)));
}

/** Whether the user has a verified authenticator (the `factors` of Supabase's user object). */
export function hasAuthenticator(user: { factors?: { status?: string }[] | null }): boolean {
  return (user.factors ?? []).some((f) => f.status === 'verified');
}

/** Why the session is refused, or null. */
export function sessionProblem(role: string | null | undefined, authenticator: boolean, token: string): string | null {
  if (role !== 'admin' && !authenticator) return null;
  return trustedSession(token) ? null : SESSION_PROBLEM;
}
