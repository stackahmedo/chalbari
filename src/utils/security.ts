const ADMIN_SESSION_KEY = 'chalbari_admin_session_v2';
const RATE_LIMIT_KEY = 'chalbari_admin_ratelimit_v1';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 60 * 1000; // 60 seconds

// Default SHA-256 hex of local dev passphrase (never store plaintext password in source)
const DEFAULT_ADMIN_USER = 'tohriyo';
const DEFAULT_PASS_SHA256 =
  'b3282a2f2a28757b3a18ab833de16a9c54518c0b0cf493e3f0a7cf09386f326a';

export interface AdminSession {
  username: string;
  role: 'owner';
  issuedAt: number;
  expiresAt: number;
}

interface RateLimitState {
  failures: number;
  lockedUntil: number;
}

async function sha256Hex(text: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(text);
    const buf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return '';
}

export function getRateLimitStatus(): { locked: boolean; remainingSec: number } {
  try {
    const raw = window.sessionStorage.getItem(RATE_LIMIT_KEY);
    if (!raw) return { locked: false, remainingSec: 0 };
    const state = JSON.parse(raw) as RateLimitState;
    const now = Date.now();
    if (state.lockedUntil > now) {
      return { locked: true, remainingSec: Math.ceil((state.lockedUntil - now) / 1000) };
    }
    return { locked: false, remainingSec: 0 };
  } catch {
    return { locked: false, remainingSec: 0 };
  }
}

function recordFailedAttempt(): { locked: boolean; remainingSec: number } {
  try {
    const raw = window.sessionStorage.getItem(RATE_LIMIT_KEY);
    const prev: RateLimitState = raw ? (JSON.parse(raw) as RateLimitState) : { failures: 0, lockedUntil: 0 };
    const failures = prev.failures + 1;
    const lockedUntil = failures >= MAX_ATTEMPTS ? Date.now() + LOCKOUT_MS : 0;
    window.sessionStorage.setItem(RATE_LIMIT_KEY, JSON.stringify({ failures, lockedUntil }));
    return {
      locked: lockedUntil > 0,
      remainingSec: lockedUntil > 0 ? Math.ceil(LOCKOUT_MS / 1000) : 0,
    };
  } catch {
    return { locked: false, remainingSec: 0 };
  }
}

function clearRateLimit() {
  try {
    window.sessionStorage.removeItem(RATE_LIMIT_KEY);
  } catch {
    // ignore
  }
}

export function readAdminSession(): AdminSession | null {
  try {
    const raw = window.sessionStorage.getItem(ADMIN_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AdminSession;
    if (!parsed.expiresAt || Date.now() > parsed.expiresAt) {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function revokeAdminSession() {
  try {
    window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
  } catch {
    // ignore
  }
}

export async function verifyAdminCredentials(
  usernameInput: string,
  passwordInput: string
): Promise<{ ok: boolean; session?: AdminSession; error?: string }> {
  const limit = getRateLimitStatus();
  if (limit.locked) {
    return {
      ok: false,
      error: `Too many failed attempts. Try again in ${limit.remainingSec}s.`,
    };
  }

  const expectedUser = (import.meta.env?.VITE_ADMIN_USERNAME as string | undefined) || DEFAULT_ADMIN_USER;
  const expectedHash =
    (import.meta.env?.VITE_ADMIN_PASS_SHA256 as string | undefined) || DEFAULT_PASS_SHA256;

  const cleanUser = usernameInput.trim().toLowerCase();
  const cleanPass = passwordInput.trim();
  const digest = await sha256Hex(cleanPass);

  if (cleanUser === expectedUser.toLowerCase() && digest === expectedHash) {
    clearRateLimit();
    const now = Date.now();
    const session: AdminSession = {
      username: expectedUser,
      role: 'owner',
      issuedAt: now,
      expiresAt: now + SESSION_TTL_MS,
    };
    try {
      window.sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
    } catch {
      // ignore
    }
    return { ok: true, session };
  }

  const nextLimit = recordFailedAttempt();
  if (nextLimit.locked) {
    return {
      ok: false,
      error: `Too many failed attempts. Locked for ${nextLimit.remainingSec}s.`,
    };
  }
  return { ok: false, error: 'Invalid username or password.' };
}
