import { redirect } from 'next/navigation';
import '../../styles/dashboard.css';
import InsightsView from '../../components/InsightsView.jsx';
import { getAuthenticatedUser } from '../../lib/auth.js';
import { getInsightsData } from '../../lib/dashboardData.js';

export const metadata = {
  title: 'AI Insights — LedgerMind',
  description: 'Multi-agent AI spending analysis, budget calibration, and savings decisions.',
};

export default async function InsightsPage() {
  const session = await getAuthenticatedUser().catch(() => null);
  if (!session?.userId) {
    redirect('/login?next=/insights');
  }

  const data = await getInsightsData(session.userId);
  const user = {
    uid: session.userId,
    email: session.email,
    name: session.name,
  };
  return <InsightsView data={data} user={user} />;
}
