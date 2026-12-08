'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useGlassCards } from '../hooks/useLiquidGlass.js';
import { isDarkScheme, subscribeTheme } from '../utils/theme.js';
import FluidCursor from './FluidCursor.jsx';
import Navbar from './Navbar.jsx';
import PdfImportModal from './PdfImportModal.jsx';

const DASH_LINKS = [
  { href: '#overview', label: 'Overview' },
  { href: '#growth', label: 'Growth' },
  { href: '#insights', label: 'AI Insights' },
  { href: '#recent-activity', label: 'Recent activity' },
];

const formatINR = (n) => `₹${Math.round(Math.abs(n)).toLocaleString('en-IN')}`;
const formatPaiseINR = (paise) => formatINR((Number(paise) || 0) / 100);
const formatNet = (net) => `${net >= 0 ? '+' : '-'}${formatINR(net)}`;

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

export default function Dashboard({ data }) {
  const router = useRouter();
  const bentoRef = useRef(null);
  const deletingRef = useRef(false);
  const analyzingRef = useRef(false);
  const [dark, setDark] = useState(true);
  const [range, setRange] = useState('7d');
  const [activeBarIdx, setActiveBarIdx] = useState(4);
  const [hoveredBarIdx, setHoveredBarIdx] = useState(null);
  const [activeSliceIdx, setActiveSliceIdx] = useState(0);
  const [pieAnim, setPieAnim] = useState({ progress: 1, rotate: 0, scale: 1 });
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeNotice, setAnalyzeNotice] = useState(null);
  const [habitOverride, setHabitOverride] = useState(null);
  const [updatingDecisionId, setUpdatingDecisionId] = useState(null);

  const hasData = Boolean(data?.ok && data?.hasData);
  const kpis = data?.kpis ?? [];
  const growthSeries = data?.growthSeries ?? {};
  const expenseCategories = data?.expenseCategories ?? [];
  const transactions = data?.transactions ?? [];
  const categories = data?.summary?.categories ?? [];
  const activeHabits = habitOverride || data?.habits || { headline: '', insights: [] };
  const recurringLeaks = data?.recurringLeaks ?? [];
  const budgets = data?.budgets ?? [];
  const decisions = data?.decisions ?? [];

  useEffect(() => {
    setDark(isDarkScheme());
    return subscribeTheme(() => setDark(isDarkScheme()));
  }, []);

  useEffect(() => {
    if (!hasData) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPieAnim({ progress: 1, rotate: 0, scale: 1 });
      return undefined;
    }

    let raf = 0;
    const duration = 2300;
    const start = performance.now();

    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      if (t < 0.61) {
        const u = t / 0.61;
        const eased = 1 - Math.pow(1 - u, 3);
        setPieAnim({ progress: eased, rotate: 0, scale: 1 });
      } else if (t < 0.805) {
        const u = (t - 0.61) / 0.195;
        const bounce = 0.5 - 0.5 * Math.cos(u * Math.PI);
        setPieAnim({
          progress: 1 - 0.045 * bounce,
          rotate: -2.5 * bounce,
          scale: 1 - 0.015 * bounce,
        });
      } else {
        const u = (t - 0.805) / 0.195;
        const settle = 1 - Math.pow(1 - u, 2);
        setPieAnim({
          progress: 0.955 + 0.045 * settle,
          rotate: -2.5 * (1 - settle),
          scale: 0.985 + 0.015 * settle,
        });
      }
      if (t < 1) raf = requestAnimationFrame(tick);
    };

    setPieAnim({ progress: 0, rotate: 0, scale: 1 });
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [hasData]);

  useGlassCards(bentoRef, ':scope > .dash-glass-card');

  const palette = dark
    ? { green: '#59d499', red: '#ff6363', yellow: '#ffc533', blue: '#57c1ff', muted: '#9c9c9d' }
    : { green: '#157a4b', red: '#c83232', yellow: '#945d00', blue: '#0e6ba8', muted: '#525860' };

  const growth = growthSeries[range] ?? growthSeries['7d'] ?? { delta: '+0.0%', max: 1000, ticks: ['1k'], points: [] };
  const safeBarIdx = growth.points.length ? Math.min(activeBarIdx, growth.points.length - 1) : 0;
  const activePoint = growth.points[safeBarIdx] || { full: '—', income: 0, expense: 0 };
  const activePointNet = activePoint.income - activePoint.expense;

  const safeSliceIdx = expenseCategories.length ? Math.min(activeSliceIdx, expenseCategories.length - 1) : 0;
  const activeSlice = expenseCategories[safeSliceIdx] || { name: 'No expenses', pct: 0, amount: 0 };

  const radius = 82;
  const circumference = 2 * Math.PI * radius;
  let runningOffset = 0;

  const visibleTransactions = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = transactions.filter((tx) => {
      if (filterCat !== 'All' && tx.category !== filterCat) return false;
      if (q && !tx.desc.toLowerCase().includes(q) && !tx.party.toLowerCase().includes(q) && !tx.category.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'high') return b.amount - a.amount;
      if (sortBy === 'low') return a.amount - b.amount;
      return b.iso.localeCompare(a.iso);
    });
  }, [transactions, search, filterCat, sortBy]);

  const handleRunAnalysis = async () => {
    if (!hasData || analyzingRef.current) return;

    analyzingRef.current = true;
    setAnalyzing(true);
    setAnalyzeNotice(null);

    try {
      const res = await fetch('/api/agents/analyze', { method: 'POST' });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error || 'AI analysis failed.');
      }
      if (json.habit) {
        setHabitOverride(json.habit);
      }
      const warnCount = json.guardrail?.warnings?.length ?? 0;
      const piiCount = json.guardrail?.piiStrippedCount ?? 0;
      setAnalyzeNotice({
        type: 'success',
        text: `AI analysis complete for ${json.latestMonth || 'latest month'} · ${json.budgets?.length ?? 0} budgets calibrated · ${json.decisions?.length ?? 0} decisions · Guardrail: ${warnCount} adjustment(s), ${piiCount} PII stripped.`,
      });
      router.refresh();
    } catch (err) {
      setAnalyzeNotice({
        type: 'error',
        text: err?.message || 'Failed to run AI analysis.',
      });
    } finally {
      analyzingRef.current = false;
      setAnalyzing(false);
    }
  };

  const handleDecisionStatus = async (decisionId, status) => {
    if (!decisionId || updatingDecisionId) return;
    setUpdatingDecisionId(decisionId);
    try {
      const res = await fetch(`/api/decisions/${decisionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error || 'Failed to update decision.');
      }
      router.refresh();
    } catch (err) {
      setAnalyzeNotice({
        type: 'error',
        text: err?.message || 'Could not update decision status.',
      });
    } finally {
      setUpdatingDecisionId(null);
    }
  };

  const handleDeleteAll = async () => {
    if (!hasData || deletingRef.current) return;
    const total = data?.summary?.totalCount ?? transactions.length;
    if (!window.confirm(`Delete all ${total} transactions? This cannot be undone.`)) {
      return;
    }

    deletingRef.current = true;
    setDeleting(true);
    setDeleteError('');

    try {
      const res = await fetch('/api/transactions', { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error || 'Failed to delete transactions.');
      }
      setSearch('');
      setFilterCat('All');
      router.refresh();
    } catch (err) {
      setDeleteError(err?.message || 'Failed to delete transactions.');
    } finally {
      deletingRef.current = false;
      setDeleting(false);
    }
  };

  const badgeText = !data?.ok
    ? 'Neon DB offline · Auth bypassed'
    : hasData
      ? `Neon DB · ${data.summary.totalCount} txns · Auth bypassed`
      : 'Neon DB · No transactions yet · Auth bypassed';

  return (
    <div id="root">
      <div className="page-bg" aria-hidden="true" />
      <FluidCursor />
      <Navbar
        logoHref="/"
        links={DASH_LINKS}
        action={<Link href="/" className="btn btn-primary">Back home</Link>}
      />

      <main className="dash-shell" id="overview">
        <div className="dash-overview-head">
          <h1>Overview</h1>
          <div className="dash-head-actions">
            <span className="dash-badge">{badgeText}</span>
            <PdfImportModal />
            <button
              type="button"
              className="btn btn-primary"
              disabled={!hasData || analyzing}
              onClick={handleRunAnalysis}
            >
              {analyzing ? 'Analyzing...' : 'Run AI Analysis'}
            </button>
            <button
              type="button"
              className="btn dash-btn-danger"
              disabled={!hasData || deleting}
              onClick={handleDeleteAll}
            >
              {deleting ? 'Deleting...' : 'Delete all'}
            </button>
          </div>
        </div>

        {deleteError && <p className="dash-dialog-alert is-error">{deleteError}</p>}
        {analyzeNotice && (
          <p className={`dash-dialog-alert ${analyzeNotice.type === 'error' ? 'is-error' : 'is-success'}`}>
            {analyzeNotice.text}
          </p>
        )}

        <div className="dash-bento" ref={bentoRef}>
          {!data?.ok ? (
            <section className="dash-glass-card" style={{ gridColumn: '1 / -1', padding: '24px' }}>
              <h2>Database connection unavailable</h2>
              <p style={{ marginTop: '8px', opacity: 0.85 }}>{data?.message}</p>
              {data?.errorCode === 'DNS_ENOTFOUND' && (
                <p style={{ marginTop: '10px', opacity: 0.78 }}>
                  In Windows Settings → Network &amp; internet → Wi-Fi → Hardware properties → DNS server assignment (Manual), set IPv4 DNS to <code>1.1.1.1</code> / <code>8.8.8.8</code> and IPv6 DNS to <code>2606:4700:4700::1111</code> / <code>2001:4860:4860::8888</code> (or leave IPv6 off), then refresh.
                </p>
              )}
            </section>
          ) : !hasData ? (
            <section className="dash-glass-card" style={{ gridColumn: '1 / -1', padding: '24px' }}>
              <h2>No transactions in Neon yet</h2>
              <p style={{ marginTop: '8px', opacity: 0.85 }}>
                Run <code>npm run db:seed</code> to populate sample transactions or import a bank statement.
              </p>
            </section>
          ) : (
            <>
              {kpis.map((kpi) => {
                const stroke = kpi.tone === 'red' ? palette.red : palette.green;
                return (
                  <article key={kpi.id} className="dash-glass-card dash-kpi-card">
                    <div className="dash-kpi-top">
                      <div>
                        <span className="dash-kpi-label">{kpi.label}</span>
                        <div className="dash-kpi-value-row">
                          <strong className="dash-kpi-value num">{kpi.value}</strong>
                          <span className={`dash-delta num ${kpi.positive ? 'pos' : 'neg'}`}>
                            {kpi.delta}
                          </span>
                        </div>
                      </div>
                    </div>
                    <Sparkline data={kpi.history} stroke={stroke} fill={stroke} />
                  </article>
                );
              })}

              <section className="dash-glass-card dash-growth-card" id="growth" aria-labelledby="growth-heading">
                <div className="dash-card-head">
                  <div className="dash-card-title">
                    <h2 id="growth-heading">Spending &amp; Income Growth</h2>
                    <span className={`dash-delta num ${growth.delta.startsWith('-') ? 'neg' : 'pos'}`}>
                      {growth.delta}
                    </span>
                  </div>
                  <div className="dash-segmented" role="group" aria-label="Timeframe">
                    {['7d', '1m', '3m'].map((key) => (
                      <button
                        key={key}
                        type="button"
                        className={`dash-seg-btn ${range === key ? 'is-active' : ''}`}
                        onClick={() => {
                          setRange(key);
                          setActiveBarIdx(Math.min(4, (growthSeries[key]?.points?.length ?? 1) - 1));
                        }}
                      >
                        {key}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="dash-growth-wrap">
                  <div className="dash-growth-legend">
                    <span className="dash-dot-label">
                      <span className="dash-dot" style={{ background: palette.green }} />
                      Income
                    </span>
                    <span className="dash-dot-label">
                      <span className="dash-dot" style={{ background: palette.red }} />
                      Spending
                    </span>
                  </div>

                  <div className="dash-bar-chart">
                    <div className="dash-y-axis" aria-hidden="true">
                      {growth.ticks.map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                    </div>
                    <div className="dash-bars-grid" key={range} onMouseLeave={() => setHoveredBarIdx(null)}>
                      {growth.points.map((pt, idx) => {
                        const incH = pt.income > 0 ? Math.max(8, Math.round((pt.income / growth.max) * 100)) : 4;
                        const expH = pt.expense > 0 ? Math.max(8, Math.round((pt.expense / growth.max) * 100)) : 4;
                        const peak = Math.max(incH, expH);
                        const isHovered = hoveredBarIdx === idx;
                        const edgeClass = idx === 0 ? 'is-left' : idx === growth.points.length - 1 ? 'is-right' : '';
                        const net = pt.income - pt.expense;
                        return (
                          <button
                            key={`${range}-${pt.label}-${idx}`}
                            type="button"
                            className={`dash-bar-col ${safeBarIdx === idx ? 'is-active' : ''}`}
                            style={{ '--peak': `${peak}%` }}
                            onMouseEnter={() => {
                              setActiveBarIdx(idx);
                              setHoveredBarIdx(idx);
                            }}
                            onFocus={() => {
                              setActiveBarIdx(idx);
                              setHoveredBarIdx(idx);
                            }}
                            onBlur={() => setHoveredBarIdx(null)}
                            onClick={() => setActiveBarIdx(idx)}
                            aria-label={`${pt.full}: Income ${formatINR(pt.income)}, Spending ${formatINR(pt.expense)}`}
                          >
                            {isHovered && (
                              <span className={`dash-bar-popover ${edgeClass}`} role="tooltip">
                                <strong>{pt.full}</strong>
                                <span className="num">Income <em className="pop-inc">{formatINR(pt.income)}</em></span>
                                <span className="num">Spending <em className="pop-exp">{formatINR(pt.expense)}</em></span>
                                <span className="num">Net <em>{formatNet(net)}</em></span>
                              </span>
                            )}
                            <span className="dash-bar-pair">
                              <span className="dash-bar income" style={{ height: `${incH}%` }} />
                              <span className="dash-bar expense" style={{ height: `${expH}%` }} />
                            </span>
                            <span className="dash-bar-label">{pt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="dash-tooltip">
                    <strong>{activePoint.full}</strong>
                    <span className="num">Income: {formatINR(activePoint.income)}</span>
                    <span className="num">Spending: {formatINR(activePoint.expense)}</span>
                    <span className={`dash-delta num ${activePointNet >= 0 ? 'pos' : 'neg'}`}>
                      Net {formatNet(activePointNet)}
                    </span>
                  </div>
                </div>
              </section>

              <section className="dash-glass-card dash-pie-card" aria-labelledby="pie-heading">
                <div className="dash-card-head">
                  <div className="dash-card-title">
                    <h2 id="pie-heading">Expense Breakdown</h2>
                  </div>
                  <span className="dash-delta pos num">{activeSlice.pct}%</span>
                </div>

                <div className="dash-pie-stage">
                  <div className="dash-pie-wrap">
                    <svg
                      viewBox="0 0 220 220"
                      width="260"
                      height="260"
                      role="img"
                      aria-label="Expense categories"
                      style={{ transform: `rotate(${pieAnim.rotate}deg) scale(${pieAnim.scale})`, transformOrigin: 'center' }}
                    >
                      {expenseCategories.map((cat, idx) => {
                        const startPct = runningOffset;
                        runningOffset += cat.pct;
                        const visiblePct = Math.max(0, Math.min(cat.pct, pieAnim.progress * 100 - startPct));
                        if (visiblePct <= 0) return null;
                        const dash = (visiblePct / 100) * circumference;
                        const offset = -((startPct / 100) * circumference);
                        const active = safeSliceIdx === idx;
                        return (
                          <circle
                            key={cat.name}
                            cx="110"
                            cy="110"
                            r={radius}
                            fill="none"
                            stroke={palette[cat.key] ?? palette.muted}
                            strokeWidth={active ? 30 : 26}
                            strokeDasharray={`${dash} ${circumference - dash}`}
                            strokeDashoffset={offset}
                            transform="rotate(-90 110 110)"
                            opacity={active ? 1 : 0.78}
                            style={{ cursor: 'pointer', transition: 'stroke-width 150ms ease, opacity 150ms ease' }}
                            onMouseEnter={() => setActiveSliceIdx(idx)}
                            onClick={() => setActiveSliceIdx(idx)}
                          />
                        );
                      })}
                    </svg>
                    <div className="dash-pie-center">
                      <strong className="num">{activeSlice.pct}%</strong>
                      <span>{activeSlice.name}</span>
                      <span className="num">{formatINR(activeSlice.amount)}</span>
                    </div>
                  </div>

                  <div className="dash-pie-legend">
                    {expenseCategories.map((cat, idx) => (
                      <button
                        key={cat.name}
                        type="button"
                        className={`dash-pie-chip ${safeSliceIdx === idx ? 'is-active' : ''}`}
                        onClick={() => setActiveSliceIdx(idx)}
                      >
                        <span className="dash-dot" style={{ background: palette[cat.key] ?? palette.muted }} />
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>
              </section>

              <section className="dash-glass-card dash-habits-card" id="insights" aria-labelledby="habits-heading">
                <div className="dash-card-head">
                  <div className="dash-card-title">
                    <h2 id="habits-heading">Spending Habits &amp; Recurring Leaks</h2>
                  </div>
                  <span className="dash-badge">{data?.latestMonth || 'Latest'}</span>
                </div>

                {activeHabits.headline && (
                  <p className="dash-habit-headline">{activeHabits.headline}</p>
                )}

                {activeHabits.insights?.length > 0 && (
                  <div className="dash-insights-grid">
                    {activeHabits.insights.map((ins, idx) => (
                      <div key={`${ins.title}-${idx}`} className={`dash-insight-tile is-${ins.tone || 'neutral'}`}>
                        <strong>{ins.title}</strong>
                        <p>{ins.detail}</p>
                      </div>
                    ))}
                  </div>
                )}

                {recurringLeaks.length > 0 && (
                  <div className="dash-leaks-strip" aria-label="Detected recurring payments">
                    <span className="dash-leaks-label">Recurring:</span>
                    {recurringLeaks.map((leak) => (
                      <span key={leak.merchant} className="dash-badge">
                        {leak.merchant} · {formatPaiseINR(leak.monthlyEstimatePaise)}/mo · {leak.monthsSeen}m
                      </span>
                    ))}
                  </div>
                )}
              </section>

              <section className="dash-glass-card dash-budgets-card" aria-labelledby="budgets-heading">
                <div className="dash-card-head">
                  <div className="dash-card-title">
                    <h2 id="budgets-heading">Recommended Budgets</h2>
                  </div>
                  <span className="dash-badge">{budgets.length} categories</span>
                </div>

                {budgets.length === 0 ? (
                  <p className="dash-dialog-alert">
                    No AI budgets calibrated yet. Click <strong>Run AI Analysis</strong> above to generate history-grounded monthly caps.
                  </p>
                ) : (
                  <div className="dash-budget-list">
                    {budgets.map((b) => {
                      const statusClass =
                        b.status === 'Over' ? 'is-over' : b.status === 'Watch' ? 'is-watch' : 'is-track';
                      const fillWidth = Math.min(100, Math.max(0, b.pctUsed));
                      return (
                        <div key={b.id || b.category} className="dash-budget-row">
                          <div className="dash-budget-top">
                            <span className="dash-budget-cat">{b.category}</span>
                            <div className="dash-budget-nums">
                              <span className="num">
                                {formatPaiseINR(b.spentPaise)} / {formatPaiseINR(b.capPaise)}
                              </span>
                              <span className={`dash-budget-pill ${statusClass}`}>{b.status}</span>
                            </div>
                          </div>
                          <div className="dash-budget-track" aria-hidden="true">
                            <div
                              className={`dash-budget-fill ${statusClass}`}
                              style={{ inlineSize: `${fillWidth}%` }}
                            />
                          </div>
                          {b.rationale && <p className="dash-budget-rationale">{b.rationale}</p>}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="dash-glass-card dash-decisions-card" aria-labelledby="decisions-heading">
                <div className="dash-card-head">
                  <div className="dash-card-title">
                    <h2 id="decisions-heading">Suggested Next Decisions</h2>
                  </div>
                  <span className="dash-badge">Read-only guidance</span>
                </div>

                {decisions.length === 0 ? (
                  <p className="dash-dialog-alert">
                    No savings decisions generated yet. Click <strong>Run AI Analysis</strong> above to get personalized recommendations.
                  </p>
                ) : (
                  <div className="dash-decision-list">
                    {decisions.map((d) => {
                      const busy = updatingDecisionId === d.id;
                      const isAccepted = d.status === 'accepted';
                      const isDismissed = d.status === 'dismissed';
                      return (
                        <div key={d.id} className={`dash-decision-item ${isDismissed ? 'is-dismissed' : ''}`}>
                          <div className="dash-decision-top">
                            <strong className="dash-decision-title">{d.title}</strong>
                            <span className="dash-decision-impact num">
                              +{formatPaiseINR(d.impactPaise)}/mo
                            </span>
                          </div>
                          {d.reason && <p className="dash-decision-reason">{d.reason}</p>}
                          <div className="dash-decision-actions">
                            {d.status === 'pending' ? (
                              <>
                                <button
                                  type="button"
                                  className="dash-dec-btn is-accept"
                                  disabled={busy}
                                  onClick={() => handleDecisionStatus(d.id, 'accepted')}
                                >
                                  {busy ? 'Saving...' : 'Accept'}
                                </button>
                                <button
                                  type="button"
                                  className="dash-dec-btn is-dismiss"
                                  disabled={busy}
                                  onClick={() => handleDecisionStatus(d.id, 'dismissed')}
                                >
                                  Dismiss
                                </button>
                              </>
                            ) : (
                              <span className={`dash-status ${isAccepted ? 'completed' : 'scheduled'}`}>
                                {isAccepted ? 'Accepted' : 'Dismissed'}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <p className="dash-decision-disclaimer">
                  Informational cashflow guidance only — LedgerMind never initiates payments or gives regulated investment advice.
                </p>
              </section>

              <section className="dash-glass-card dash-activity-card" id="recent-activity" aria-labelledby="activity-heading">
                <div className="dash-card-head">
                  <div className="dash-card-title">
                    <h2 id="activity-heading">Recent Activity</h2>
                  </div>
                  <div className="dash-toolbar">
                    <input
                      type="search"
                      className="dash-input"
                      placeholder="Search transactions..."
                      aria-label="Search recent transactions"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                    <select
                      className="dash-select"
                      aria-label="Filter by category"
                      value={filterCat}
                      onChange={(e) => setFilterCat(e.target.value)}
                    >
                      <option value="All">Filter: All</option>
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                    <select
                      className="dash-select"
                      aria-label="Sort transactions"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                    >
                      <option value="newest">Sort by: Newest</option>
                      <option value="high">Sort by: Highest</option>
                      <option value="low">Sort by: Lowest</option>
                    </select>
                  </div>
                </div>

                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead>
                      <tr>
                        <th scope="col">Date</th>
                        <th scope="col">Description</th>
                        <th scope="col">Category</th>
                        <th scope="col">Type</th>
                        <th scope="col">Amount</th>
                        <th scope="col">Counterparty</th>
                        <th scope="col">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleTransactions.length ? (
                        visibleTransactions.map((tx) => (
                          <tr key={tx.id}>
                            <td className="num">{tx.date}</td>
                            <td className="tx-desc">{tx.desc}</td>
                            <td>{tx.category}</td>
                            <td>{tx.type}</td>
                            <td className={`num ${tx.type === 'Credit' ? 'tx-amount credit' : ''}`}>
                              {tx.type === 'Credit' ? `+${formatINR(tx.amount)}` : formatINR(tx.amount)}
                            </td>
                            <td>{tx.party}</td>
                            <td>
                              <span className={`dash-status ${tx.status.toLowerCase()}`}>{tx.status}</span>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={7}>No matching transactions.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
