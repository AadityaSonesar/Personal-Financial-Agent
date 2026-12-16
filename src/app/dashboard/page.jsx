import '../../styles/dashboard.css';
import Dashboard from '../../components/Dashboard.jsx';
import { getOverviewData } from '../../lib/dashboardData.js';

export const metadata = {
  title: 'Dashboard — LedgerMind',
  description: 'Personal cashflow KPIs, spending growth, and category breakdown.',
};

export default async function DashboardPage() {
  const data = await getOverviewData();
  return <Dashboard data={data} />;
}
