import { connection } from 'next/server';
import LandingPage from '../components/LandingPage.jsx';
import { getAuthenticatedUser } from '../lib/auth.js';

export default async function Page() {
  await connection();
  const session = await getAuthenticatedUser().catch(() => null);
  return <LandingPage isAuthenticated={Boolean(session?.userId)} />;
}
