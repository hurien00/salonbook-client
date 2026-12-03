/**
 * In-memory cache for the Better Auth JWT used as a Bearer token when
 * calling the Express API.
 *
 * The token is intentionally kept in memory only (never localStorage) so a
 * page reload always obtains a fresh token from the auth server. Access
 * tokens are short-lived (15 minutes by default).
 */

type CachedToken = {
  token: string;
  /** Unix epoch milliseconds. */
  expiresAt: number;
};

/** Refresh a little early so a request is not sent with an expiring token. */
const EXPIRY_SKEW_MS = 30_000;

/**
 * Token caching is browser-only. On the server, module state is shared across
 * requests, so caching a token there could leak one user's token to another.
 */
const canCacheToken = typeof window !== 'undefined';

let cachedToken: CachedToken | null = null;

function decodeExpiry(token: string): number {
  try {
    const payload = token.split('.')[1];
    if (!payload) return 0;

    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    const decoded = JSON.parse(globalThis.atob(padded)) as { exp?: unknown };

    return typeof decoded.exp === 'number' ? decoded.exp * 1000 : 0;
  } catch {
    return 0;
  }
}

export function setAuthToken(token: string | null | undefined): void {
  if (!canCacheToken) return;

  if (!token) {
    cachedToken = null;
    return;
  }

  const expiresAt = decodeExpiry(token);
  cachedToken = expiresAt > Date.now() ? { token, expiresAt } : null;
}

export function getAuthToken(): string | null {
  if (!canCacheToken || !cachedToken) return null;

  if (cachedToken.expiresAt - EXPIRY_SKEW_MS <= Date.now()) {
    cachedToken = null;
    return null;
  }

  return cachedToken.token;
}

export function clearAuthToken(): void {
  if (!canCacheToken) return;
  cachedToken = null;
}
