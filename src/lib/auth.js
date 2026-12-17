import { createHmac, timingSafeEqual } from 'node:crypto';

// Strict authentication enforced across all user workspace routes and APIs.
export const AUTH_BYPASSED = false;
export const DEFAULT_USER_ID = 'demo-user';
export const SESSION_COOKIE_NAME = 'lm_session';
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export class UnauthorizedError extends Error {
  constructor(message = 'Authentication required.') {
    super(message);
    this.name = 'UnauthorizedError';
    this.status = 401;
  }
}

export function getStartRoute() {
  return AUTH_BYPASSED ? '/dashboard' : '/login';
}

export function assertAuthenticatedUserId(userId) {
  const clean = typeof userId === 'string' ? userId.trim() : '';
  if (!clean) {
    throw new UnauthorizedError('Authenticated userId is required.');
  }
  return clean;
}

export function getSessionCookieOptions(maxAge = SESSION_MAX_AGE_SECONDS) {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge,
  };
}

export function getClearSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  };
}

function getSessionSecret() {
  return (
    process.env.SESSION_SECRET ||
    process.env.AUTH_SECRET ||
    process.env.GROQ_API_KEY ||
    'ledgermind-dev-session-secret-change-in-prod'
  );
}

export function createSessionToken(userId, ttlOrOptions = SESSION_MAX_AGE_SECONDS) {
  const cleanUserId = String(userId || '').trim();
  if (!cleanUserId) {
    throw new Error('userId is required to create a session token.');
  }

  let ttlSeconds = SESSION_MAX_AGE_SECONDS;
  let email = null;
  let name = null;

  if (typeof ttlOrOptions === 'number') {
    ttlSeconds = ttlOrOptions;
  } else if (ttlOrOptions && typeof ttlOrOptions === 'object') {
    ttlSeconds =
      typeof ttlOrOptions.ttlSeconds === 'number'
        ? ttlOrOptions.ttlSeconds
        : SESSION_MAX_AGE_SECONDS;
    email = typeof ttlOrOptions.email === 'string' ? ttlOrOptions.email : null;
    name = typeof ttlOrOptions.name === 'string' ? ttlOrOptions.name : null;
  }

  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const payloadObj = { sub: cleanUserId, exp };
  if (email) payloadObj.email = email;
  if (name) payloadObj.name = name;

  const payload = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const sig = createHmac('sha256', getSessionSecret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, providedSig] = parts;
  if (!payload || !providedSig) return null;

  const expectedSig = createHmac('sha256', getSessionSecret()).update(payload).digest('base64url');
  const bufA = Buffer.from(providedSig, 'utf8');
  const bufB = Buffer.from(expectedSig, 'utf8');
  if (bufA.length !== bufB.length || !timingSafeEqual(bufA, bufB)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!parsed?.sub || typeof parsed.sub !== 'string') return null;
    if (typeof parsed.exp === 'number' && parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return {
      userId: parsed.sub,
      email: typeof parsed.email === 'string' ? parsed.email : null,
      name: typeof parsed.name === 'string' ? parsed.name : null,
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

function parseCookieHeader(cookieHeader, name) {
  if (!cookieHeader || typeof cookieHeader !== 'string') return null;
  for (const part of cookieHeader.split(';')) {
    const eqIdx = part.indexOf('=');
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    if (key === name) {
      return decodeURIComponent(part.slice(eqIdx + 1).trim());
    }
  }
  return null;
}

async function readSessionCookie(request) {
  if (request?.headers) {
    const headerCookie = request.headers.get?.('cookie') ?? request.headers.cookie;
    const token = parseCookieHeader(headerCookie, SESSION_COOKIE_NAME);
    if (token) return token;
  }

  try {
    const { cookies } = await import('next/headers');
    const store = await cookies();
    return store.get(SESSION_COOKIE_NAME)?.value ?? null;
  } catch {
    return null;
  }
}

export async function getAuthenticatedUser(request) {
  const token = await readSessionCookie(request);
  const verified = verifySessionToken(token);
  if (verified?.userId) {
    return {
      userId: verified.userId,
      email: verified.email,
      name: verified.name,
      authenticated: true,
      authMode: 'firebase_session',
    };
  }

  if (AUTH_BYPASSED) {
    return { userId: DEFAULT_USER_ID, email: null, name: null, authenticated: true, authMode: 'bypass' };
  }

  return null;
}

export async function requireAuthenticatedUser(request) {
  const session = await getAuthenticatedUser(request);
  if (!session?.userId) {
    throw new UnauthorizedError('Valid authenticated session is required.');
  }
  return session;
}
