'use client';

import Link from 'next/link';
import LiquidGlass from './LiquidGlass.jsx';
import Navbar from './Navbar.jsx';

export const WORKSPACE_LINKS = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/insights', label: 'AI Insights' },
  { href: '/transactions', label: 'Transactions' },
];

export function WorkspaceEmptyState({ data }) {
  if (!data?.ok) {
    return (
      <LiquidGlass
        as="section"
        className="dash-glass-card"
        variant="regular"
        refractive={false}
        radius={18}
        style={{ gridColumn: '1 / -1', padding: '24px' }}
      >
        <h2>Database connection unavailable</h2>
        <p style={{ marginTop: '8px', opacity: 0.85 }}>{data?.message}</p>
        {data?.errorCode === 'DNS_ENOTFOUND' && (
          <p style={{ marginTop: '10px', opacity: 0.78 }}>
            Check your local DNS resolver (e.g. set DNS to <code>1.1.1.1</code> / <code>8.8.8.8</code>) so your machine can resolve <code>*.aws.neon.tech</code>, then refresh.
          </p>
        )}
      </LiquidGlass>
    );
  }

  return (
    <LiquidGlass
      as="section"
      className="dash-glass-card"
      variant="regular"
      refractive={false}
      radius={18}
      style={{ gridColumn: '1 / -1', padding: '24px' }}
    >
      <h2>No transactions in Neon yet</h2>
      <p style={{ marginTop: '8px', opacity: 0.85 }}>
        Click <strong>Import PDF</strong> above to upload a bank statement (parsed &amp; masked locally in your browser) or run <code>npm run db:seed</code> to populate sample transactions.
      </p>
    </LiquidGlass>
  );
}

export default function WorkspaceShell({ mainId = 'workspace-main', children }) {
  return (
    <div id="root">
      <div className="page-bg is-workspace" aria-hidden="true" />
      <Navbar
        logoHref="/"
        links={WORKSPACE_LINKS}
        action={<Link href="/" className="btn btn-primary">Back home</Link>}
      />
      <main className="dash-shell" id={mainId}>
        {children}
      </main>
    </div>
  );
}
