'use client';

import { getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from 'firebase/auth';

function resolveFirebaseConfig(configOverride) {
  const clean = (v) => (typeof v === 'string' ? v.trim() : '');
  return {
    apiKey: clean(configOverride?.apiKey) || clean(process.env.NEXT_PUBLIC_FIREBASE_API_KEY),
    authDomain: clean(configOverride?.authDomain) || clean(process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN),
    projectId: clean(configOverride?.projectId) || clean(process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID),
    storageBucket:
      clean(configOverride?.storageBucket) || clean(process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET),
    messagingSenderId:
      clean(configOverride?.messagingSenderId) ||
      clean(process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID),
    appId: clean(configOverride?.appId) || clean(process.env.NEXT_PUBLIC_FIREBASE_APP_ID),
  };
}

export function isFirebaseClientConfigured(configOverride) {
  const cfg = resolveFirebaseConfig(configOverride);
  return Boolean(cfg.apiKey && cfg.authDomain && cfg.projectId && cfg.appId);
}

export function getFirebaseAuth(configOverride) {
  const cfg = resolveFirebaseConfig(configOverride);
  if (!cfg.apiKey || !cfg.authDomain || !cfg.projectId || !cfg.appId) {
    throw new Error('Firebase client environment variables are not configured.');
  }
  const app = getApps().length > 0 ? getApps()[0] : initializeApp(cfg);
  return getAuth(app);
}

function createGoogleProvider() {
  const provider = new GoogleAuthProvider();
  provider.addScope('email');
  provider.addScope('profile');
  provider.setCustomParameters({ prompt: 'select_account' });
  return provider;
}

export async function signInWithGoogle(configOverride) {
  const auth = getFirebaseAuth(configOverride);
  const provider = createGoogleProvider();
  try {
    const cred = await signInWithPopup(auth, provider);
    return { user: cred.user, redirected: false };
  } catch (err) {
    if (
      err?.code === 'auth/popup-blocked' ||
      err?.code === 'auth/operation-not-supported-in-this-environment'
    ) {
      await signInWithRedirect(auth, provider);
      return { user: null, redirected: true };
    }
    throw err;
  }
}

export async function completeGoogleRedirectSignIn(configOverride) {
  if (!isFirebaseClientConfigured(configOverride)) return null;
  const auth = getFirebaseAuth(configOverride);
  const result = await getRedirectResult(auth);
  return result?.user ?? null;
}

export async function signOutFirebase(configOverride) {
  if (!isFirebaseClientConfigured(configOverride)) return;
  try {
    const auth = getFirebaseAuth(configOverride);
    await signOut(auth);
  } catch {
    // Ignore client sign-out error; server cookie clearance still completes logout.
  }
}

export function mapFirebaseAuthError(err) {
  const code = err?.code || '';
  const host = typeof window !== 'undefined' ? window.location.hostname : 'localhost';

  switch (code) {
    case 'auth/unauthorized-domain':
      return `Domain "${host}" is not authorized for Firebase sign-in. Add "${host}" under Firebase Console → Authentication → Settings → Authorized domains.`;
    case 'auth/operation-not-allowed':
      return 'Google sign-in is disabled in Firebase Console. Enable Google under Firebase Console → Authentication → Sign-in method.';
    case 'auth/configuration-not-found':
      return 'Firebase Authentication is not initialized for this project yet. Open Firebase Console → Authentication → Get started and enable the Google provider.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completing. Please try again.';
    case 'auth/cancelled-popup-request':
      return 'Another sign-in window is already open. Please finish or close it and try again.';
    case 'auth/popup-blocked':
      return 'Browser blocked the sign-in popup. Redirecting to Google Sign-In instead...';
    case 'auth/network-request-failed':
      return 'Network error while contacting Google/Firebase Authentication. Check your connection and try again.';
    case 'auth/invalid-api-key':
      return 'Invalid NEXT_PUBLIC_FIREBASE_API_KEY in .env. Copy the exact apiKey from Firebase Console → Project Settings and restart the server.';
    default: {
      const msg = err?.message || 'Google sign-in failed. Please try again.';
      return code ? `${msg} (${code})` : msg;
    }
  }
}
