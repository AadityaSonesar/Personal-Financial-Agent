'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import LiquidGlass from './LiquidGlass.jsx';
import PdfImportModal from './PdfImportModal.jsx';
import WorkspaceShell, { WorkspaceEmptyState } from './WorkspaceShell.jsx';

const formatINR = (n) => `₹${Math.round(Math.abs(n)).toLocaleString('en-IN')}`;
const formatPaiseINR = (paise) => formatINR((Number(paise) || 0) / 100);
const formatSignedPaiseINR = (paise) => {
  const num = Number(paise) || 0;
  return `${num >= 0 ? '+' : '-'}${formatPaiseINR(num)}`;
};

function HealthRing({ score }) {
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));
  const r = 42;
  const c = 2 * Math.PI * r;
  const dash = (clamped / 100) * c;
  const tone =
    clamped >= 70 ? 'var(--color-accent-green)' : clamped >= 50 ? 'var(--color-accent-yellow)' : 'var(--color-accent-red)';
  const rating = clamped >= 75 ? 'Strong' : clamped >= 55 ? 'Balanced' : 'Tight';

  return (
    <div className="ai-health-ring">
      <svg viewBox="0 0 112 112" width="112" height="112" role="img" aria-label={`Financial health score ${clamped} out of 100`}>
        <circle
          cx="56"
          cy="56"
          r={r}
          fill="none"
          stroke="var(--color-surface-glass)"
          strokeWidth="10"
        />
        <circle
          cx="56"
          cy="56"
          r={r}
          fill="none"
          stroke={tone}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${Math.max(0, c - dash)}`}
          transform="rotate(-90 56 56)"
          style={{ transition: 'stroke-dasharray 320ms ease' }}
        />
      </svg>
      <div className="ai-health-center">
        <strong className="num">{clamped}</strong>
        <span>{rating}</span>
      </div>
    </div>
  );
}

function computeStatusFromCap(spentPaise, capPaise) {
  const spent = Number(spentPaise) || 0;
  const cap = Number(capPaise) || 0;
  if (cap <= 0) return spent > 0 ? 'Over' : 'On track';
  if (spent > cap) return 'Over';
  if (spent > cap * 0.85) return 'Watch';
  return 'On track';
}

export default function InsightsView({ data, user }) {
  const router = useRouter();
  const analyzingRef = useRef(false);

  const [analyzing, setAnalyzing] = useState(false);
  const [notice, setNotice] = useState(null);
  const [habitOverride, setHabitOverride] = useState(null);
  const [budgetList, setBudgetList] = useState(() => data?.budgets ?? []);
  const [decisionList, setDecisionList] = useState(() => data?.decisions ?? []);

  const [budgetFilter, setBudgetFilter] = useState('All');
  const [decisionTab, setDecisionTab] = useState('pending'); // pending | accepted | all
  const [updatingDecisionId, setUpdatingDecisionId] = useState(null);

  const [editingBudgetId, setEditingBudgetId] = useState(null);
  const [capInputRupees, setCapInputRupees] = useState('');
  const [savingBudgetId, setSavingBudgetId] = useState(null);

  useEffect(() => {
    setBudgetList(data?.budgets ?? []);
  }, [data?.budgets]);

  useEffect(() => {
    setDecisionList(data?.decisions ?? []);
  }, [data?.decisions]);

  const hasData = Boolean(data?.ok && data?.hasData);
  const snapshot = data?.snapshot;
  const activeHabits = habitOverride || data?.habits || { headline: '', insights: [] };
  const recurringLeaks = data?.recurringLeaks ?? [];
  const topMerchants = data?.topMerchants ?? [];

  const handleRunAnalysis = async () => {
    if (!hasData || analyzingRef.current) return;

    analyzingRef.current = true;
    setAnalyzing(true);
    setNotice(null);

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
      setNotice({
        type: 'success',
        text: `AI analysis complete for ${json.latestMonth || 'latest month'} · ${json.budgets?.length ?? 0} budgets calibrated · ${json.decisions?.length ?? 0} decisions · Guardrail: ${warnCount} adjustment(s), ${piiCount} PII stripped.`,
      });
      router.refresh();
    } catch (err) {
      setNotice({
        type: 'error',
        text: err?.message || 'Failed to run AI analysis.',
      });
    } finally {
      analyzingRef.current = false;
      setAnalyzing(false);
    }
  };

  const handleDecisionStatus = async (decisionId, nextStatus) => {
    if (!decisionId || updatingDecisionId) return;
    const prevList = decisionList;
    setUpdatingDecisionId(decisionId);
    setDecisionList((cur) =>
      cur.map((d) => (d.id === decisionId ? { ...d, status: nextStatus } : d)),
    );

    try {
      const res = await fetch(`/api/decisions/${decisionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error || 'Failed to update decision.');
      }
      router.refresh();
    } catch (err) {
      setDecisionList(prevList);
      setNotice({
        type: 'error',
        text: err?.message || 'Could not update decision status.',
      });
    } finally {
      setUpdatingDecisionId(null);
    }
  };

  const startEditBudget = (budget) => {
    setEditingBudgetId(budget.id);
    setCapInputRupees(String(Math.round((budget.capPaise || 0) / 100)));
  };

  const cancelEditBudget = () => {
    setEditingBudgetId(null);
    setCapInputRupees('');
  };

  const saveBudgetOverride = async (budget, overrideRupeesOrNull) => {
    if (!budget?.id || savingBudgetId) return;
    let overridePaise = null;
    if (overrideRupeesOrNull !== null) {
      const parsedRupees = Math.round(Number(overrideRupeesOrNull));
      if (!Number.isFinite(parsedRupees) || parsedRupees <= 0) {
        setNotice({ type: 'error', text: 'Enter a valid positive budget cap in ₹.' });
        return;
      }
      overridePaise = parsedRupees * 100;
    }

    const prevBudgets = budgetList;
    const nextCapPaise = overridePaise ?? budget.suggestedPaise;
    const nextPct = nextCapPaise > 0 ? Math.round((budget.spentPaise / nextCapPaise) * 100) : 0;

    setSavingBudgetId(budget.id);
    setBudgetList((cur) =>
      cur.map((b) =>
        b.id === budget.id
          ? {
              ...b,
              overridePaise,
              capPaise: nextCapPaise,
              pctUsed: nextPct,
              status: computeStatusFromCap(b.spentPaise, nextCapPaise),
            }
          : b,
      ),
    );
    setEditingBudgetId(null);

    try {
      const res = await fetch(`/api/budgets/${budget.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ overridePaise }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error || 'Failed to update budget cap.');
      }
      router.refresh();
    } catch (err) {
      setBudgetList(prevBudgets);
      setNotice({
        type: 'error',
        text: err?.message || 'Could not update budget cap.',
      });
    } finally {
      setSavingBudgetId(null);
    }
  };

  const budgetCounts = useMemo(() => {
    const counts = { All: budgetList.length, Over: 0, Watch: 0, 'On track': 0 };
    for (const b of budgetList) {
      if (b.status === 'Over') counts.Over += 1;
      else if (b.status === 'Watch') counts.Watch += 1;
      else counts['On track'] += 1;
    }
    return counts;
  }, [budgetList]);

  const filteredBudgets = useMemo(() => {
    if (budgetFilter === 'All') return budgetList;
    return budgetList.filter((b) => b.status === budgetFilter);
  }, [budgetList, budgetFilter]);

  const totalBudgetMetrics = useMemo(() => {
    const totalSpent = budgetList.reduce((s, b) => s + (b.spentPaise || 0), 0);
    const totalCap = budgetList.reduce((s, b) => s + (b.capPaise || 0), 0);
    const pct = totalCap > 0 ? Math.round((totalSpent / totalCap) * 100) : 0;
    return { totalSpent, totalCap, pct };
  }, [budgetList]);

  const decisionCounts = useMemo(() => {
    let pending = 0;
    let accepted = 0;
    let totalActionablePaise = 0;
    for (const d of decisionList) {
      if (d.status === 'pending') {
        pending += 1;
        totalActionablePaise += d.impactPaise || 0;
      } else if (d.status === 'accepted') {
        accepted += 1;
        totalActionablePaise += d.impactPaise || 0;
      }
    }
    return { pending, accepted, all: decisionList.length, totalActionablePaise };
  }, [decisionList]);

  const visibleDecisions = useMemo(() => {
    if (decisionTab === 'pending') return decisionList.filter((d) => d.status === 'pending');
    if (decisionTab === 'accepted') return decisionList.filter((d) => d.status === 'accepted');
    return decisionList;
  }, [decisionList, decisionTab]);

  const badgeText = !data?.ok
    ? 'Neon DB offline'
    : `Mastra AI · ${snapshot?.monthLabel || data.latestMonth} · ${data.totalCount} txns`;

  const spendDelta = Number(snapshot?.expenseDeltaPct || 0);
  const spendDeltaGood = spendDelta <= 0;

  return (
    <WorkspaceShell mainId="insights" user={user}>
      <div className="dash-overview-head">
        <div>
          <h1>AI Financial Insights</h1>
        </div>
        <div className="dash-head-actions">
          {(!data?.ok || hasData) && <span className="dash-badge">{badgeText}</span>}
          {hasData && (
            <PdfImportModal
              onImportNotice={(msg) => setNotice({ type: 'success', text: msg })}
            />
          )}
          <button
            type="button"
            className="btn btn-primary"
            disabled={!hasData || analyzing}
            onClick={handleRunAnalysis}
          >
            {analyzing ? 'Analyzing...' : 'Run AI Analysis'}
          </button>
          <Link href="/dashboard" className="btn">Overview</Link>
        </div>
      </div>

      {notice && (
        <div
          className={`dash-dialog-alert dash-notice-row ${notice.type === 'error' ? 'is-error' : 'is-success'}`}
          role="status"
        >
          <span>{notice.text}</span>
          <button
            type="button"
            className="dash-notice-dismiss"
            onClick={() => setNotice(null)}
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
            onImportNotice={(msg) => setNotice({ type: 'success', text: msg })}
          />
        ) : (
          <>
            {/* Zone 1: Executive AI Briefing Hero */}
            <LiquidGlass
              as="section"
              className="dash-glass-card ai-hero-card"
              variant="regular"
              refractive={false}
              radius={18}
              aria-labelledby="ai-briefing-heading"
            >
              <div className="ai-hero-main">
                <div className="ai-hero-copy">
                  <span className="dash-eyebrow">
                    AI Financial Briefing · {snapshot?.monthLabel || data.latestMonth}
                  </span>
                  <h2 id="ai-briefing-heading" className="ai-hero-headline">
                    {activeHabits.headline || 'Click Run AI Analysis to generate your personalized cashflow briefing.'}
                  </h2>
                  <div className="ai-hero-meta">
                    <span className="dash-badge">
                      Income {formatPaiseINR(snapshot?.incomePaise)}
                    </span>
                    <span className="dash-badge">
                      Expenses {formatPaiseINR(snapshot?.expensePaise)}
                    </span>
                    <span className="dash-badge">
                      Net {formatSignedPaiseINR(snapshot?.netPaise)}
                    </span>
                    <span className="dash-badge">Guardrail verified</span>
                  </div>
                </div>
                <HealthRing score={snapshot?.healthScore ?? 60} />
              </div>

              {analyzing && (
                <div className="dash-progress-card" role="status" aria-live="polite">
                  <div className="dash-progress-top">
                    <span className="dash-progress-label">
                      Running HabitAnalyst, BudgetAgent, DecisionAdvisor &amp; Guardrail...
                    </span>
                    <span className="dash-progress-pct num">Working</span>
                  </div>
                  <div className="dash-progress-track" aria-hidden="true">
                    <div className="dash-progress-fill is-indeterminate" style={{ inlineSize: '65%' }} />
                  </div>
                </div>
              )}
            </LiquidGlass>

            {/* Zone 2: 4 Executive KPI Cards */}
            <LiquidGlass
              as="article"
              className="dash-glass-card ai-kpi-card"
              variant="regular"
              refractive={false}
              interactive
              radius={18}
            >
              <span className="dash-kpi-label">Monthly Savings Rate</span>
              <div className="dash-kpi-value-row">
                <strong className="dash-kpi-value num">{snapshot?.savingsRatePct ?? 0}%</strong>
                <span className={`dash-delta num ${(snapshot?.savingsRatePct ?? 0) >= 20 ? 'pos' : 'neg'}`}>
                  {(snapshot?.savingsRatePct ?? 0) >= 20 ? 'Healthy' : 'Watch'}
                </span>
              </div>
              <p className="ai-kpi-sub">
                {formatSignedPaiseINR(snapshot?.netPaise)} net cashflow in {snapshot?.monthLabel}
              </p>
            </LiquidGlass>

            <LiquidGlass
              as="article"
              className="dash-glass-card ai-kpi-card"
              variant="regular"
              refractive={false}
              interactive
              radius={18}
            >
              <span className="dash-kpi-label">Monthly Spend vs Prior</span>
              <div className="dash-kpi-value-row">
                <strong className="dash-kpi-value num">{formatPaiseINR(snapshot?.expensePaise)}</strong>
                <span className={`dash-delta num ${spendDeltaGood ? 'pos' : 'neg'}`}>
                  {spendDelta > 0 ? `+${spendDelta}%` : `${spendDelta}%`}
                </span>
              </div>
              <p className="ai-kpi-sub">
                {snapshot?.previousMonthLabel
                  ? `Compared to ${snapshot.previousMonthLabel}`
                  : 'Baseline month tracking'}
              </p>
            </LiquidGlass>

            <LiquidGlass
              as="article"
              className="dash-glass-card ai-kpi-card"
              variant="regular"
              refractive={false}
              interactive
              radius={18}
            >
              <span className="dash-kpi-label">Budget Health</span>
              <div className="dash-kpi-value-row">
                <strong className="dash-kpi-value num">
                  {budgetList.length > 0
                    ? `${budgetCounts['On track']}/${budgetList.length}`
                    : '—'}
                </strong>
                <span className={`dash-delta num ${budgetCounts.Over > 0 ? 'neg' : 'pos'}`}>
                  {budgetList.length > 0
                    ? budgetCounts.Over > 0
                      ? `${budgetCounts.Over} Over`
                      : 'On track'
                    : 'Pending'}
                </span>
              </div>
              <p className="ai-kpi-sub">
                {budgetList.length > 0
                  ? `${budgetCounts.Watch} watch · ${budgetCounts.Over} over cap`
                  : 'Run AI Analysis to calibrate caps'}
              </p>
            </LiquidGlass>

            <LiquidGlass
              as="article"
              className="dash-glass-card ai-kpi-card"
              variant="regular"
              refractive={false}
              interactive
              radius={18}
            >
              <span className="dash-kpi-label">Potential Monthly Savings</span>
              <div className="dash-kpi-value-row">
                <strong className="dash-kpi-value num">
                  +{formatPaiseINR(decisionCounts.totalActionablePaise)}
                </strong>
                <span className="dash-delta pos num">/mo</span>
              </div>
              <p className="ai-kpi-sub">
                {decisionCounts.pending} pending · {decisionCounts.accepted} accepted actions
              </p>
            </LiquidGlass>

            {/* Zone 3: Budget Calibration (7 cols) + AI Action Plan (5 cols) */}
            <LiquidGlass
              as="section"
              className="dash-glass-card ai-budgets-card"
              variant="regular"
              refractive={false}
              radius={18}
              aria-labelledby="budgets-heading"
            >
              <div className="dash-card-head">
                <div className="dash-card-title">
                  <h2 id="budgets-heading">Budget Calibration</h2>
                  <span className="dash-badge">{budgetList.length} categories</span>
                </div>
                <div className="ai-filter-pills" role="group" aria-label="Filter budgets by status">
                  {['All', 'Over', 'Watch', 'On track'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      className={`ai-pill-btn ${budgetFilter === st ? 'is-active' : ''}`}
                      onClick={() => setBudgetFilter(st)}
                    >
                      {st} ({budgetCounts[st]})
                    </button>
                  ))}
                </div>
              </div>

              {budgetList.length === 0 ? (
                <p className="dash-dialog-alert">
                  No AI budgets calibrated yet. Click <strong>Run AI Analysis</strong> above to generate history-grounded monthly caps.
                </p>
              ) : (
                <>
                  <div className="ai-budget-summary">
                    <div className="dash-budget-top">
                      <span className="dash-kpi-label" style={{ margin: 0 }}>Overall Monthly Utilization</span>
                      <span className="num ai-budget-total-nums">
                        {formatPaiseINR(totalBudgetMetrics.totalSpent)} / {formatPaiseINR(totalBudgetMetrics.totalCap)} ({totalBudgetMetrics.pct}%)
                      </span>
                    </div>
                    <div className="dash-budget-track" aria-hidden="true">
                      <div
                        className={`dash-budget-fill ${totalBudgetMetrics.pct > 100 ? 'is-over' : totalBudgetMetrics.pct > 85 ? 'is-watch' : 'is-track'}`}
                        style={{ inlineSize: `${Math.min(100, Math.max(0, totalBudgetMetrics.pct))}%` }}
                      />
                    </div>
                  </div>

                  <div className="dash-budget-list">
                    {filteredBudgets.length === 0 ? (
                      <p className="dash-dialog-alert">No budgets match the &ldquo;{budgetFilter}&rdquo; filter.</p>
                    ) : (
                      filteredBudgets.map((b) => {
                        const statusClass =
                          b.status === 'Over' ? 'is-over' : b.status === 'Watch' ? 'is-watch' : 'is-track';
                        const fillWidth = Math.min(100, Math.max(0, b.pctUsed));
                        const isEditing = editingBudgetId === b.id;
                        const isSaving = savingBudgetId === b.id;
                        const hasOverride = b.overridePaise != null;

                        return (
                          <div key={b.id || b.category} className="ai-budget-item">
                            <div className="dash-budget-top">
                              <div className="ai-budget-title-wrap">
                                <span className="dash-budget-cat">{b.category}</span>
                                {hasOverride && <span className="ai-override-tag">Custom cap</span>}
                              </div>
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

                            <div className="ai-budget-foot">
                              <p className="dash-budget-rationale">
                                {b.rationale || 'Suggested monthly target based on historical spend.'}
                              </p>
                              {!isEditing ? (
                                <button
                                  type="button"
                                  className="ai-link-btn"
                                  disabled={isSaving}
                                  onClick={() => startEditBudget(b)}
                                >
                                  {isSaving ? 'Saving...' : 'Edit cap'}
                                </button>
                              ) : null}
                            </div>

                            {isEditing && (
                              <div className="ai-cap-editor">
                                <label className="ai-cap-label">
                                  <span>Monthly cap (₹)</span>
                                  <input
                                    type="number"
                                    min="1"
                                    step="100"
                                    className="dash-input ai-cap-input num"
                                    value={capInputRupees}
                                    onChange={(e) => setCapInputRupees(e.target.value)}
                                  />
                                </label>
                                <div className="ai-cap-actions">
                                  <button
                                    type="button"
                                    className="dash-dec-btn is-accept"
                                    disabled={isSaving}
                                    onClick={() => saveBudgetOverride(b, capInputRupees)}
                                  >
                                    Save
                                  </button>
                                  {hasOverride && (
                                    <button
                                      type="button"
                                      className="dash-dec-btn"
                                      disabled={isSaving}
                                      onClick={() => saveBudgetOverride(b, null)}
                                    >
                                      Reset AI cap
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    className="dash-dec-btn"
                                    disabled={isSaving}
                                    onClick={cancelEditBudget}
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </>
              )}
            </LiquidGlass>

            <LiquidGlass
              as="section"
              className="dash-glass-card ai-decisions-card"
              variant="regular"
              refractive={false}
              radius={18}
              aria-labelledby="decisions-heading"
            >
              <div className="dash-card-head">
                <div className="dash-card-title">
                  <h2 id="decisions-heading">AI Action Plan</h2>
                </div>
                <div className="ai-filter-pills" role="group" aria-label="Decision status filter">
                  {[
                    ['pending', `Pending (${decisionCounts.pending})`],
                    ['accepted', `Accepted (${decisionCounts.accepted})`],
                    ['all', `All (${decisionCounts.all})`],
                  ].map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      className={`ai-pill-btn ${decisionTab === key ? 'is-active' : ''}`}
                      onClick={() => setDecisionTab(key)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {decisionList.length > 0 && (
                <div className="ai-impact-banner">
                  <span>Estimated savings upside</span>
                  <strong className="num">+{formatPaiseINR(decisionCounts.totalActionablePaise)}/mo</strong>
                </div>
              )}

              {decisionList.length === 0 ? (
                <p className="dash-dialog-alert">
                  No savings decisions generated yet. Click <strong>Run AI Analysis</strong> above to get personalized recommendations.
                </p>
              ) : visibleDecisions.length === 0 ? (
                <p className="dash-dialog-alert">
                  No {decisionTab} decisions right now. Switch tabs to review other actions.
                </p>
              ) : (
                <div className="dash-decision-list">
                  {visibleDecisions.map((d) => {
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
            </LiquidGlass>

            {/* Zone 4: Key Spending Signals (7 cols) + Recurring Commitments (5 cols) */}
            <LiquidGlass
              as="section"
              className="dash-glass-card ai-signals-card"
              variant="regular"
              refractive={false}
              radius={18}
              aria-labelledby="signals-heading"
            >
              <div className="dash-card-head">
                <div className="dash-card-title">
                  <h2 id="signals-heading">Key Spending Signals</h2>
                </div>
                <span className="dash-badge">{snapshot?.monthLabel || data.latestMonth}</span>
              </div>

              {activeHabits.insights?.length > 0 ? (
                <div className="ai-signals-grid">
                  {activeHabits.insights.map((ins, idx) => (
                    <div key={`${ins.title}-${idx}`} className={`dash-insight-tile is-${ins.tone || 'neutral'}`}>
                      <strong>{ins.title}</strong>
                      <p>{ins.detail}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="dash-dialog-alert">
                  Run AI Analysis to uncover behavioral spending patterns across categories.
                </p>
              )}
            </LiquidGlass>

            <LiquidGlass
              as="section"
              className="dash-glass-card ai-recurring-card"
              variant="regular"
              refractive={false}
              radius={18}
              aria-labelledby="recurring-heading"
            >
              <div className="dash-card-head">
                <div className="dash-card-title">
                  <h2 id="recurring-heading">
                    {recurringLeaks.length > 0 ? 'Recurring Commitments' : 'Top Merchants'}
                  </h2>
                </div>
                <span className="dash-badge num">
                  {recurringLeaks.length > 0
                    ? `${formatPaiseINR(snapshot?.recurringMonthlyPaise)}/mo`
                    : `${topMerchants.length} merchants`}
                </span>
              </div>

              {recurringLeaks.length > 0 ? (
                <div className="ai-recurring-list">
                  {recurringLeaks.slice(0, 6).map((leak) => {
                    const maxMonthly = recurringLeaks[0]?.monthlyEstimatePaise || 1;
                    const barPct = Math.min(100, Math.max(8, Math.round((leak.monthlyEstimatePaise / maxMonthly) * 100)));
                    return (
                      <div key={leak.merchant} className="ai-recurring-row">
                        <div className="ai-recurring-top">
                          <div>
                            <strong>{leak.merchant}</strong>
                            <span>{leak.category} · {leak.monthsSeen}m seen · {leak.occurrences} txns</span>
                          </div>
                          <span className="ai-recurring-amt num">
                            {formatPaiseINR(leak.monthlyEstimatePaise)}/mo
                          </span>
                        </div>
                        <div className="dash-budget-track" aria-hidden="true">
                          <div className="dash-budget-fill is-watch" style={{ inlineSize: `${barPct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : topMerchants.length > 0 ? (
                <div className="ai-recurring-list">
                  {topMerchants.map((m) => {
                    const maxAmt = topMerchants[0]?.totalPaise || 1;
                    const barPct = Math.min(100, Math.max(8, Math.round((m.totalPaise / maxAmt) * 100)));
                    return (
                      <div key={m.merchant} className="ai-recurring-row">
                        <div className="ai-recurring-top">
                          <div>
                            <strong>{m.merchant}</strong>
                            <span>{m.category} · {m.txCount} txns</span>
                          </div>
                          <span className="ai-recurring-amt num">{formatPaiseINR(m.totalPaise)}</span>
                        </div>
                        <div className="dash-budget-track" aria-hidden="true">
                          <div className="dash-budget-fill is-track" style={{ inlineSize: `${barPct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="dash-dialog-alert">
                  No recurring subscriptions or top merchants detected for this period yet.
                </p>
              )}
            </LiquidGlass>
          </>
        )}
      </div>
    </WorkspaceShell>
  );
}
