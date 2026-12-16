import '../../styles/dashboard.css';
import TransactionsView from '../../components/TransactionsView.jsx';
import { getTransactionsPage } from '../../lib/dashboardData.js';

export const metadata = {
  title: 'Transactions — LedgerMind',
  description: 'Search, filter, and paginate your top 50 masked transactions at a time.',
};

export default async function TransactionsPage() {
  const initialData = await getTransactionsPage({ page: 1, limit: 50 });
  return <TransactionsView initialData={initialData} />;
}
