import { redirect } from 'next/navigation';
import '../../styles/dashboard.css';
import Dashboard from '../../components/Dashboard.jsx';
import { getAuthenticatedUser } from '../../lib/auth.js';
import { getOverviewData } from '../../lib/dashboardData.js';

export const metadata = {
  title: 'Dashboard — LedgerMind',
  description: 'Personal cashflow KPIs, spending growth, and category breakdown.',
};

export default async function DashboardPage() {
  const session = await getAuthenticatedUser().catch(() => null);
  if (!session?.userId) {
    redirect('/login?next=/dashboard');
  }

  const data = await getOverviewData(session.userId);
  const user = {
    uid: session.userId,
    email: session.email,
    name: session.name,
  };
  return <Dashboard data={data} user={user} />;
}
