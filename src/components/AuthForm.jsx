'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  completeGoogleRedirectSignIn,
  isFirebaseClientConfigured,
  mapFirebaseAuthError,
  signInWithGoogle,
} from '../lib/firebaseClient.js';
import LiquidGlass from './LiquidGlass.jsx';
import Navbar from './Navbar.jsx';

export default function AuthForm({ nextPath = '/dashboard', firebaseConfig }) {
  const configured = isFirebaseClientConfigured(firebaseConfig);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const createServerSession = useCallback(
    async (firebaseUser) => {
      const idToken = await firebaseUser.getIdToken(true);
      const res = await fetch('/api/auth/session', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        throw new Error(json.error || 'Could not establish authenticated server session.');
      }
      window.location.assign(nextPath || '/dashboard');
    },
    [nextPath],
  );

  useEffect(() => {
    if (!configured) return undefined;
    let active = true;
    (async () => {
      try {
        const redirectUser = await completeGoogleRedirectSignIn(firebaseConfig);
        if (active && redirectUser) {
          setBusy(true);
          await createServerSession(redirectUser);
        }
      } catch (err) {
        if (active) {
          setError(mapFirebaseAuthError(err));
          setBusy(false);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [configured, createServerSession, firebaseConfig]);

  const handleGoogleSignIn = async () => {
    if (!configured || busy) return;
    setError('');
    setBusy(true);
    try {
      const { user, redirected } = await signInWithGoogle(firebaseConfig);
      if (redirected) return;
      if (!user) {
        throw new Error('Google sign-in did not return an authenticated account.');
      }
      await createServerSession(user);
    } catch (err) {
      setError(mapFirebaseAuthError(err));
      setBusy(false);
    }
  };

  return (
    <div id="root">
      <div className="page-bg is-workspace" aria-hidden="true" />
      <Navbar
        logoHref="/"
        links={[]}
        action={
          <Link href="/" className="btn">
            Back home
          </Link>
        }
      />

      <main className="auth-shell">
        <LiquidGlass
          as="section"
          className="dash-glass-card auth-card"
          variant="regular"
          refractive={false}
          radius={22}
        >
          <div className="auth-head">
            <span className="dash-eyebrow">Google Sign-In · Isolated Ledger</span>
            <h1>Sign in to LedgerMind</h1>
            <p>
              Use your Google account to access your private, encrypted financial workspace. Data from other accounts is never shared or visible.
            </p>
          </div>

          {!configured ? (
            <div className="auth-config-warning">
              <strong>Firebase environment variables are missing</strong>
              <p>
                Add these keys from your Firebase Console (Project Settings → Web App) to{' '}
                <code>Personal-Financial-Agent/.env</code>, then restart the server:
              </p>
              <pre>
                {[
                  'NEXT_PUBLIC_FIREBASE_API_KEY=...',
                  'NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...',
                  'NEXT_PUBLIC_FIREBASE_PROJECT_ID=...',
                  'NEXT_PUBLIC_FIREBASE_APP_ID=...',
                  'FIREBASE_PROJECT_ID=...',
                ].join('\n')}
              </pre>
            </div>
          ) : (
            <>
              {error && (
                <div className="dash-dialog-alert is-error" role="alert">
                  {error}
                </div>
              )}

              <button
                type="button"
                className="btn btn-primary auth-google-btn"
                onClick={handleGoogleSignIn}
                disabled={busy}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5c-.3 1.5-1.1 2.8-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1C3.3 21.3 7.3 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.3 14.3c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3V6.6H1.3C.5 8.2 0 10.1 0 12s.5 3.8 1.3 5.4l4-3.1z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.8c1.8 0 3.4.6 4.6 1.8l3.5-3.5C18 1.2 15.2 0 12 0 7.3 0 3.3 2.7 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z"
                  />
                </svg>
                <span>{busy ? 'Signing in with Google…' : 'Continue with Google'}</span>
              </button>

              <p className="auth-note">
                New accounts start with an empty, private ledger and will be prompted to upload a bank statement PDF or set an account balance.
              </p>
            </>
          )}
        </LiquidGlass>
      </main>
    </div>
  );
}
