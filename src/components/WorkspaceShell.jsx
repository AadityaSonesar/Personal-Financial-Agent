'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signOutFirebase } from '../lib/firebaseClient.js';
import ImportFinancialDataModal from './ImportFinancialDataModal.jsx';
import LiquidGlass from './LiquidGlass.jsx';
import Navbar from './Navbar.jsx';

export const WORKSPACE_LINKS = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/insights', label: 'AI Insights' },
  { href: '/assistant', label: 'AI Assistant' },
  { href: '/transactions', label: 'Transactions' },
];

export function WorkspaceEmptyState({
  data,
  user,
  balances,
  onImportNotice,
  onImported,
  onBalanceSaved,
}) {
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

  const displayName = user?.name || user?.email || 'there';
  const balanceDone = Boolean(balances?.balancesConfigured);
  const progressPct = balanceDone ? 66 : 33;

  return (
    <LiquidGlass
      as="section"
      className="dash-glass-card dash-onboarding-card"
      variant="regular"
      refractive={false}
      radius={20}
    >
      <div className="dash-onboarding-head">
        <h2>Welcome, {displayName}!</h2>
        <ImportFinancialDataModal
          initialBalances={balances}
          onImportNotice={onImportNotice}
          onImported={onImported}
          onBalanceSaved={onBalanceSaved}
        />
      </div>

      <div className="dash-stepper">
        <div className="dash-stepper-meta">
          <span>Account Setup</span>
          <span className="num">{progressPct}%</span>
        </div>
        <div
          className="dash-stepper-bar"
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="dash-stepper-fill" style={{ width: `${progressPct}%` }} />
        </div>

        <ol className="dash-stepper-nodes">
          <li className="dash-stepper-item">
            <div className="dash-stepper-track-row">
              <span className="dash-stepper-circle is-active" aria-current="step">
                1
              </span>
              <span className="dash-stepper-connector" aria-hidden="true" />
            </div>
            <div className="dash-stepper-content">
              <strong>Upload Bank Statement PDF</strong>
              <p>Masked locally in your browser before storage.</p>
            </div>
          </li>

          <li className="dash-stepper-item">
            <div className="dash-stepper-track-row">
              <span className={`dash-stepper-circle ${balanceDone ? 'is-done' : 'is-upcoming'}`}>
                {balanceDone ? '✓' : '2'}
              </span>
              <span className="dash-stepper-connector" aria-hidden="true" />
            </div>
            <div className="dash-stepper-content">
              <strong>Set Balance &amp; Reserve</strong>
              <p>Optional — or auto-extracted from your PDF.</p>
            </div>
          </li>

          <li className="dash-stepper-item">
            <div className="dash-stepper-track-row">
              <span className="dash-stepper-circle is-upcoming">3</span>
            </div>
            <div className="dash-stepper-content">
              <strong>Unlock Insights &amp; AI Chat</strong>
              <p>View cashflow charts, budgets, and AI advice.</p>
            </div>
          </li>
        </ol>
      </div>
    </LiquidGlass>
  );
}

export default function WorkspaceShell({ mainId = 'workspace-main', user = null, children }) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await signOutFirebase();
      await fetch('/api/auth/session', { method: 'DELETE' });
    } finally {
      router.push('/login');
      router.refresh();
      setSigningOut(false);
    }
  };

  const userLabel = user?.name || user?.email || '';

  return (
    <div id="root">
      <div className="page-bg is-workspace" aria-hidden="true" />
      <Navbar
        logoHref="/"
        links={WORKSPACE_LINKS}
        action={
          <div className="dash-nav-user-actions">
            {userLabel && (
              <span className="dash-user-chip" title={user?.email || userLabel}>
                {userLabel}
              </span>
            )}
            <button
              type="button"
              className="btn"
              onClick={handleSignOut}
              disabled={signingOut}
            >
              {signingOut ? 'Signing out…' : 'Sign out'}
            </button>
          </div>
        }
      />
      <main className="dash-shell" id={mainId}>
        {children}
      </main>
    </div>
  );
}
