'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { isDarkScheme, subscribeTheme } from '../utils/theme.js';
import BalanceSettingsModal from './BalanceSettingsModal.jsx';
import ExpenseBreakdownChart from './ExpenseBreakdownChart.jsx';
import GrowthChart from './GrowthChart.jsx';
import LiquidGlass from './LiquidGlass.jsx';
import PdfImportModal from './PdfImportModal.jsx';
import WorkspaceShell, { WorkspaceEmptyState } from './WorkspaceShell.jsx';

function Sparkline({ data, stroke, fill }) {
  if (!data || data.length === 0) return null;
  const series = data.length === 1 ? [data[0], data[0]] : data;
  const w = 136;
  const h = 56;
  const min = Math.min(...series);
  const max = Math.max(...series);
  const span = max - min || 1;
  const pts = series.map((v, i) => [
    (i / (series.length - 1)) * (w - 8) + 4,
    h - 6 - ((v - min) / span) * (h - 14),
  ]);
  const linePath = pts.map(([px, py], i) => `${i ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L${pts[pts.length - 1][0].toFixed(1)} ${h} L${pts[0][0].toFixed(1)} ${h} Z`;
  const last = pts[pts.length - 1];

  return (
    <svg className="dash-spark-svg" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <path className="dash-spark-area" d={areaPath} fill={fill} fillOpacity="0.16" />
      <path
        className="dash-spark-line"
        pathLength="100"
        d={linePath}
        fill="none"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle className="dash-spark-dot" cx={last[0]} cy={last[1]} r="3" fill={stroke} />
    </svg>
  );
}

export default function Dashboard({ data, user }) {
  const [dark, setDark] = useState(true);
  const [importNotice, setImportNotice] = useState('');

  const hasData = Boolean(data?.ok && data?.hasData);
  const balances = data?.balances;
  const kpis = data?.kpis ?? [];
  const growthSeries = data?.growthSeries ?? {};
  const expenseCategories = data?.expenseCategories ?? [];
  const totalCount = data?.summary?.totalCount ?? 0;
  const latestMonthLabel = data?.summary?.latestMonthLabel || 'Latest month';

  useEffect(() => {
    setDark(isDarkScheme());
    return subscribeTheme(() => setDark(isDarkScheme()));
  }, []);

  const palette = useMemo(
    () =>
      dark
        ? { green: '#59d499', red: '#ff6363', yellow: '#ffc533', blue: '#57c1ff', muted: '#9c9c9d' }
        : { green: '#157a4b', red: '#c83232', yellow: '#945d00', blue: '#0e6ba8', muted: '#525860' },
    [dark],
  );

  const badgeText = !data?.ok
    ? 'Neon DB offline'
    : `Neon DB · ${totalCount} txns · ${latestMonthLabel}`;

  const handleBalanceSaved = (b) =>
    setImportNotice(
      `Updated available bank balance (${b?.availableBankBalanceFormatted || 'Not set'}) and protected reserve (${b?.protectedReserveFormatted || 'Not set'}).`,
    );

  return (
    <WorkspaceShell mainId="overview" user={user}>
      <div className="dash-overview-head">
        <div>
          <h1>Overview</h1>
        </div>
        <div className="dash-head-actions">
          {(!data?.ok || hasData) && <span className="dash-badge">{badgeText}</span>}
          {hasData && (
            <>
              <BalanceSettingsModal
                initialBalances={balances}
                onSaved={handleBalanceSaved}
              />
              <PdfImportModal onImportNotice={setImportNotice} />
            </>
          )}
          <Link href="/assistant" className="btn btn-primary">Ask AI Assistant</Link>
          <Link href="/insights" className="btn">AI Insights</Link>
          <Link href="/transactions" className="btn">Transactions</Link>
        </div>
      </div>

      {importNotice && (
        <div className="dash-dialog-alert is-success dash-notice-row" role="status">
          <span>{importNotice}</span>
          <button
            type="button"
            className="dash-notice-dismiss"
            onClick={() => setImportNotice('')}
            aria-label="Dismiss notice"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="dash-bento">
        {!data?.ok || !hasData ? (
          <WorkspaceEmptyState
            data={data}
            user={user}
            balances={balances}
            onImportNotice={setImportNotice}
            onBalanceSaved={handleBalanceSaved}
          />
        ) : (
          <>
            {kpis.map((kpi) => {
              const stroke = kpi.tone === 'red' ? palette.red : palette.green;
              const isConfiguredBalance = kpi.id === 'balance' && balances?.balancesConfigured;
              const displayLabel = isConfiguredBalance ? 'Available Bank Balance' : kpi.label;
              const displayValue = isConfiguredBalance
                ? balances.availableBankBalanceFormatted
                : kpi.value;
              const displayDelta = isConfiguredBalance ? 'Configured' : kpi.delta;
              return (
                <LiquidGlass
                  key={kpi.id}
                  as="article"
                  className="dash-glass-card dash-kpi-card"
                  variant="regular"
                  refractive={false}
                  interactive
                  radius={18}
                >
                  <div className="dash-kpi-top">
                    <div>
                      <span className="dash-kpi-label">{displayLabel}</span>
                      <div className="dash-kpi-value-row">
                        <strong className="dash-kpi-value num">{displayValue}</strong>
                        <span className={`dash-delta num ${kpi.positive || isConfiguredBalance ? 'pos' : 'neg'}`}>
                          {displayDelta}
                        </span>
                      </div>
                    </div>
                  </div>
                  <Sparkline data={kpi.history} stroke={stroke} fill={stroke} />
                </LiquidGlass>
              );
            })}

            <GrowthChart growthSeries={growthSeries} palette={palette} />
            <ExpenseBreakdownChart expenseCategories={expenseCategories} palette={palette} />

            <div className="dash-quick-nav-grid">
              <LiquidGlass
                as={Link}
                href="/insights"
                className="dash-glass-card dash-quick-card"
                variant="regular"
                refractive={false}
                interactive
                radius={18}
              >
                <div className="dash-quick-top">
                  <span className="dash-eyebrow">AI Insights</span>
                  <span className="dash-quick-arrow" aria-hidden="true">→</span>
                </div>
                <h3>Get AI Insights</h3>
                <p>
                  Review your {latestMonthLabel} spending habits, calibrate monthly budgets, and see personalized savings actions.
                </p>
              </LiquidGlass>

              <LiquidGlass
                as={Link}
                href="/assistant"
                className="dash-glass-card dash-quick-card"
                variant="regular"
                refractive={false}
                interactive
                radius={18}
              >
                <div className="dash-quick-top">
                  <span className="dash-eyebrow">AI Assistant</span>
                  <span className="dash-quick-arrow" aria-hidden="true">→</span>
                </div>
                <h3>Chat with Finance Assistant</h3>
                <p>
                  Ask about purchases, budgets, recurring bills, or cash flow — like &ldquo;Can I afford a ₹60,000 laptop?&rdquo;
                </p>
              </LiquidGlass>
            </div>
          </>
        )}
      </div>
    </WorkspaceShell>
  );
}
