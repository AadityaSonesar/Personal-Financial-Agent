import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import '../../styles/dashboard.css';
import AuthForm from '../../components/AuthForm.jsx';
import { getAuthenticatedUser } from '../../lib/auth.js';

export const metadata = {
  title: 'Sign In — LedgerMind',
  description: 'Sign in with your Google account to access your private financial ledger and AI advisor.',
};

function sanitizeNextPath(raw) {
  if (typeof raw !== 'string') return '/dashboard';
  const trimmed = raw.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/login')) {
    return '/dashboard';
  }
  return trimmed;
}

export default async function LoginPage({ searchParams }) {
  await connection();
  const params = await searchParams;
  const nextPath = sanitizeNextPath(params?.next);

  const session = await getAuthenticatedUser().catch(() => null);
  if (session?.userId) {
    redirect(nextPath);
  }

  const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || '',
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || '',
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '',
  };

  return <AuthForm nextPath={nextPath} firebaseConfig={firebaseConfig} />;
}
