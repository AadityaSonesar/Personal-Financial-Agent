import '../../styles/dashboard.css';
import InsightsView from '../../components/InsightsView.jsx';
import { getInsightsData } from '../../lib/dashboardData.js';

export const metadata = {
  title: 'AI Insights — LedgerMind',
  description: 'Multi-agent AI spending analysis, budget calibration, and savings decisions.',
};

export default async function InsightsPage() {
  const data = await getInsightsData();
  return <InsightsView data={data} />;
}
