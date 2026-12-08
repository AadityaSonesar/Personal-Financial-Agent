import '../../styles/dashboard.css';
import Dashboard from '../../components/Dashboard.jsx';
import { getDashboardData } from '../../lib/dashboardData.js';

export const metadata = {
  title: 'Dashboard — LedgerMind',
  description: 'Personal spending analysis, budget recommendations, and financial decision guidance.',
};

export default async function DashboardPage() {
  const data = await getDashboardData();
  return <Dashboard data={data} />;
}
