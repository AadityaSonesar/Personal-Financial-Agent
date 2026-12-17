import { createVerify } from 'node:crypto';

const FIREBASE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

let cachedCerts = null;
let cachedCertsExpiresAt = 0;

export class FirebaseAuthError extends Error {
  constructor(message, code = 'FIREBASE_INVALID_TOKEN', status = 401) {
    super(message);
    this.name = 'FirebaseAuthError';
    this.code = code;
    this.status = status;
  }
}

export function getFirebaseProjectId(explicitProjectId) {
  const id =
    explicitProjectId ||
    process.env.FIREBASE_PROJECT_ID ||
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
    '';
  return String(id).trim();
}

export function isFirebaseServerConfigured() {
  return Boolean(getFirebaseProjectId());
}

function parseMaxAgeSeconds(cacheControl) {
  if (!cacheControl || typeof cacheControl !== 'string') return 3600;
  const match = cacheControl.match(/max-age=(\d+)/i);
  const seconds = match ? Number(match[1]) : 3600;
  return Number.isFinite(seconds) && seconds > 0 ? seconds : 3600;
}

async function fetchGoogleFirebaseCerts(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && cachedCerts && now < cachedCertsExpiresAt) {
    return cachedCerts;
  }

  const res = await fetch(FIREBASE_CERTS_URL, {
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  });

  if (!res.ok) {
    throw new FirebaseAuthError(
      `Failed to fetch Google Firebase public certificates (${res.status}).`,
      'FIREBASE_CERTS_UNAVAILABLE',
      503,
    );
  }

  const certs = await res.json();
  if (!certs || typeof certs !== 'object') {
    throw new FirebaseAuthError(
      'Google Firebase public certificate response was invalid.',
      'FIREBASE_CERTS_UNAVAILABLE',
      503,
    );
  }

  const maxAgeSec = parseMaxAgeSeconds(res.headers.get('cache-control'));
  cachedCerts = certs;
  cachedCertsExpiresAt = now + maxAgeSec * 1000;
  return certs;
}

function decodeBase64UrlJson(segment, label) {
  try {
    const raw = Buffer.from(segment, 'base64url').toString('utf8');
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Not an object');
    }
    return parsed;
  } catch {
    throw new FirebaseAuthError(`Malformed Firebase ID token ${label}.`, 'FIREBASE_INVALID_TOKEN', 401);
  }
}

export async function verifyFirebaseIdToken(idToken, options = {}) {
  const projectId = getFirebaseProjectId(options.projectId);
  if (!projectId) {
    throw new FirebaseAuthError(
      'Firebase authentication is not configured on the server (missing FIREBASE_PROJECT_ID / NEXT_PUBLIC_FIREBASE_PROJECT_ID).',
      'FIREBASE_NOT_CONFIGURED',
      503,
    );
  }

  if (!idToken || typeof idToken !== 'string') {
    throw new FirebaseAuthError('Firebase ID token is required.', 'FIREBASE_INVALID_TOKEN', 401);
  }

  const parts = idToken.trim().split('.');
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) {
    throw new FirebaseAuthError('Invalid Firebase ID token structure.', 'FIREBASE_INVALID_TOKEN', 401);
  }

  const [headerB64, payloadB64, signatureB64] = parts;
  const header = decodeBase64UrlJson(headerB64, 'header');
  const payload = decodeBase64UrlJson(payloadB64, 'payload');

  if (header.alg !== 'RS256') {
    throw new FirebaseAuthError('Unsupported Firebase ID token signing algorithm.', 'FIREBASE_INVALID_TOKEN', 401);
  }
  if (!header.kid || typeof header.kid !== 'string') {
    throw new FirebaseAuthError('Firebase ID token missing key identifier (kid).', 'FIREBASE_INVALID_TOKEN', 401);
  }

  const nowSeconds =
    typeof options.nowSeconds === 'number' ? options.nowSeconds : Math.floor(Date.now() / 1000);

  if (payload.aud !== projectId) {
    throw new FirebaseAuthError('Firebase ID token audience mismatch.', 'FIREBASE_INVALID_TOKEN', 401);
  }

  const expectedIssuer = `https://securetoken.google.com/${projectId}`;
  if (payload.iss !== expectedIssuer) {
    throw new FirebaseAuthError('Firebase ID token issuer mismatch.', 'FIREBASE_INVALID_TOKEN', 401);
  }

  if (typeof payload.sub !== 'string' || payload.sub.trim().length === 0 || payload.sub.length > 128) {
    throw new FirebaseAuthError('Firebase ID token subject (uid) is invalid.', 'FIREBASE_INVALID_TOKEN', 401);
  }

  if (typeof payload.exp !== 'number' || payload.exp <= nowSeconds) {
    throw new FirebaseAuthError('Firebase ID token has expired.', 'FIREBASE_TOKEN_EXPIRED', 401);
  }

  if (typeof payload.iat !== 'number' || payload.iat > nowSeconds + 300) {
    throw new FirebaseAuthError('Firebase ID token issued-at timestamp is invalid.', 'FIREBASE_INVALID_TOKEN', 401);
  }

  if (
    payload.auth_time !== undefined &&
    (typeof payload.auth_time !== 'number' || payload.auth_time > nowSeconds + 300)
  ) {
    throw new FirebaseAuthError('Firebase ID token auth_time is invalid.', 'FIREBASE_INVALID_TOKEN', 401);
  }

  const loadCerts = options.getCerts || fetchGoogleFirebaseCerts;
  let certs = await loadCerts(false);
  let certPem = certs?.[header.kid];

  if (!certPem && !options.getCerts) {
    certs = await loadCerts(true);
    certPem = certs?.[header.kid];
  }

  if (!certPem || typeof certPem !== 'string') {
    throw new FirebaseAuthError('Firebase ID token signing key not recognized.', 'FIREBASE_INVALID_TOKEN', 401);
  }

  let verified = false;
  try {
    const verifier = createVerify('RSA-SHA256');
    verifier.update(`${headerB64}.${payloadB64}`);
    verifier.end();
    verified = verifier.verify(certPem, Buffer.from(signatureB64, 'base64url'));
  } catch {
    verified = false;
  }

  if (!verified) {
    throw new FirebaseAuthError('Firebase ID token signature verification failed.', 'FIREBASE_INVALID_SIGNATURE', 401);
  }

  return {
    uid: payload.sub.trim(),
    email: typeof payload.email === 'string' ? payload.email : null,
    emailVerified: Boolean(payload.email_verified),
    name: typeof payload.name === 'string' ? payload.name : null,
    picture: typeof payload.picture === 'string' ? payload.picture : null,
  };
}
