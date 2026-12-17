import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  createSessionToken,
  getAuthenticatedUser,
  getClearSessionCookieOptions,
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
} from '../../../../lib/auth.js';
import { FirebaseAuthError, verifyFirebaseIdToken } from '../../../../lib/firebaseServer.js';

const sessionSchema = z.object({
  idToken: z.string().min(20),
});

export async function GET(request) {
  const session = await getAuthenticatedUser(request);
  return NextResponse.json({
    ok: true,
    authenticated: Boolean(session),
    user: session
      ? {
          uid: session.userId,
          email: session.email,
          name: session.name,
        }
      : null,
  });
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = sessionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'Valid Firebase ID token is required.' }, { status: 400 });
  }

  try {
    const verified = await verifyFirebaseIdToken(parsed.data.idToken);
    const sessionToken = createSessionToken(verified.uid, {
      email: verified.email,
      name: verified.name,
    });

    const response = NextResponse.json({
      ok: true,
      user: {
        uid: verified.uid,
        email: verified.email,
        name: verified.name,
      },
    });
    response.cookies.set(SESSION_COOKIE_NAME, sessionToken, getSessionCookieOptions());
    return response;
  } catch (err) {
    if (err instanceof FirebaseAuthError) {
      return NextResponse.json(
        { ok: false, error: err.message, code: err.code },
        { status: err.status || 401 },
      );
    }
    console.warn('[api/auth/session] Verification failed:', err?.message || err);
    return NextResponse.json(
      { ok: false, error: 'Failed to verify Firebase session.' },
      { status: 401 },
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE_NAME, '', getClearSessionCookieOptions());
  return response;
}
