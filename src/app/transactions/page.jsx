import { redirect } from 'next/navigation';
import '../../styles/dashboard.css';
import TransactionsView from '../../components/TransactionsView.jsx';
import { getAuthenticatedUser } from '../../lib/auth.js';
import { getTransactionsPage } from '../../lib/dashboardData.js';

export const metadata = {
  title: 'Transactions — LedgerMind',
  description: 'Search, filter, and paginate your top 50 masked transactions at a time.',
};

export default async function TransactionsPage() {
  const session = await getAuthenticatedUser().catch(() => null);
  if (!session?.userId) {
    redirect('/login?next=/transactions');
  }

  const initialData = await getTransactionsPage({
    userId: session.userId,
    page: 1,
    limit: 50,
  });
  const user = {
    uid: session.userId,
    email: session.email,
    name: session.name,
  };
  return <TransactionsView initialData={initialData} user={user} />;
}
