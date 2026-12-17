'use client';

const formatINR = (paise) => {
  if (paise == null || !Number.isFinite(Number(paise))) return 'Not set';
  const sign = Number(paise) < 0 ? '-' : '';
  return `${sign}₹${Math.round(Math.abs(Number(paise)) / 100).toLocaleString('en-IN')}`;
};

function verdictTone(verdict) {
  if (verdict === 'Comfortable') return 'is-good';
  if (verdict === 'Affordable with caution') return 'is-warn';
  if (verdict === 'Not currently affordable') return 'is-bad';
  return 'is-neutral';
}

export default function FinanceChatCards({ cards, onConfigureBalances }) {
  if (!Array.isArray(cards) || cards.length === 0) return null;

  const uniqueCards = [];
  const seenKeys = new Set();
  for (const card of cards) {
    if (!card || typeof card !== 'object') continue;
    const key = `${card.kind}:${String(card.title || '').trim().toLowerCase()}`;
    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      uniqueCards.push(card);
    }
  }

  return (
    <div className="chat-cards-stack">
      {uniqueCards.map((card, idx) => {
        if (card.kind === 'affordability') {
          const displayedCashPaise = card.effectiveCashPaise ?? card.availableBankBalancePaise;
          const balanceLabel =
            card.balanceSource === 'derived_from_transactions'
              ? 'Cash (from txns)'
              : 'Bank Balance';
          return (
            <div key={`aff-${idx}`} className="chat-result-card">
              <div className="chat-card-head">
                <strong>{card.title}</strong>
                <span className={`chat-verdict-pill ${verdictTone(card.verdict)}`}>
                  {card.verdict}
                </span>
              </div>
              <div className="chat-kv-grid">
                <div>
                  <span>{balanceLabel}</span>
                  <strong className="num">{formatINR(displayedCashPaise)}</strong>
                </div>
                <div>
                  <span>Upcoming Obligations</span>
                  <strong className="num">{formatINR(card.upcomingObligationsPaise)}</strong>
                </div>
                <div>
                  <span>Protected Reserve</span>
                  <strong className="num">{formatINR(card.protectedReservesPaise)}</strong>
                </div>
                <div>
                  <span>Available for Purchase</span>
                  <strong className="num">{formatINR(card.availableForPurchasePaise)}</strong>
                </div>
                {card.emiDetails && (
                  <div>
                    <span>Est. EMI ({card.emiDetails.tenureMonths}m)</span>
                    <strong className="num">{card.emiDetails.monthlyEmiFormatted}/mo</strong>
                  </div>
                )}
              </div>
              {card.missingInformation?.length > 0 && (
                <p className="chat-card-note">Missing: {card.missingInformation.join(' ')}</p>
              )}
              {card.verdict === 'Insufficient information' && onConfigureBalances && (
                <div className="chat-card-actions">
                  <button type="button" className="ai-link-btn" onClick={onConfigureBalances}>
                    Set Bank Balance &amp; Reserve →
                  </button>
                </div>
              )}
            </div>
          );
        }

        if (card.kind === 'transactions') {
          return (
            <div key={`tx-${idx}`} className="chat-result-card">
              <div className="chat-card-head">
                <strong>{card.title} ({card.totalCount})</strong>
                <span className="chat-card-meta num">
                  Debit {card.totalDebitFormatted} · Credit {card.totalCreditFormatted}
                </span>
              </div>
              {card.items?.length > 0 ? (
                <ul className="chat-tx-list">
                  {card.items.map((tx) => (
                    <li key={tx.id}>
                      <div>
                        <strong>{tx.merchant}</strong>
                        <span>{tx.date} · {tx.category}{tx.paymentMode ? ` · ${tx.paymentMode}` : ''}</span>
                      </div>
                      <span className={`num ${tx.type === 'credit' ? 'chat-pos' : ''}`}>
                        {tx.type === 'credit' ? `+${tx.amountFormatted}` : tx.amountFormatted}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="chat-card-note">No matching transactions.</p>
              )}
            </div>
          );
        }

        if (card.kind === 'budgets') {
          return (
            <div key={`bdg-${idx}`} className="chat-result-card">
              <div className="chat-card-head">
                <strong>{card.title}</strong>
                {card.totals && (
                  <span className="chat-card-meta num">
                    {card.totals.totalSpentFormatted} / {card.totals.totalBudgetFormatted} ({card.totals.overallUtilizationPct}%)
                  </span>
                )}
              </div>
              {card.unconfiguredCategoryResult ? (
                <p className="chat-card-note">{card.unconfiguredCategoryResult.message}</p>
              ) : card.items?.length > 0 ? (
                <div className="chat-budget-bars">
                  {card.items.map((b) => (
                    <div key={b.id || b.category} className="chat-budget-item">
                      <div className="chat-budget-top">
                        <span>{b.category} <em>({b.sourceLabel})</em></span>
                        <span className="num">
                          {b.actualSpendingFormatted} / {b.budgetAmountFormatted} ({b.utilizationPct}%)
                        </span>
                      </div>
                      <div className="dash-budget-track">
                        <div
                          className={`dash-budget-fill ${b.isExceeded ? 'is-over' : b.utilizationPct > 85 ? 'is-watch' : 'is-track'}`}
                          style={{ inlineSize: `${Math.min(100, Math.max(0, b.utilizationPct))}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="chat-card-note">No budgets configured for this period.</p>
              )}
            </div>
          );
        }

        if (card.kind === 'spending') {
          return (
            <div key={`spd-${idx}`} className="chat-result-card">
              <div className="chat-card-head">
                <strong>{card.title}</strong>
                <span className="chat-card-meta num">
                  {card.totalSpendFormatted} spent · {card.averageDailySpendFormatted}/day
                </span>
              </div>
              <div className="chat-budget-bars">
                {card.topCategories?.map((c) => (
                  <div key={c.category} className="chat-budget-item">
                    <div className="chat-budget-top">
                      <span>{c.category}</span>
                      <span className="num">{c.amountFormatted} ({c.sharePct}%)</span>
                    </div>
                    <div className="dash-budget-track">
                      <div className="dash-budget-fill is-track" style={{ inlineSize: `${Math.min(100, c.sharePct)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        }

        if (card.kind === 'cashflow') {
          return (
            <div key={`cf-${idx}`} className="chat-result-card">
              <div className="chat-card-head">
                <strong>{card.title}</strong>
                <span className={`chat-verdict-pill ${card.isNegativeCashFlow ? 'is-bad' : 'is-good'}`}>
                  {card.savingsRatePct}% savings rate
                </span>
              </div>
              <div className="chat-kv-grid">
                <div><span>Earned Income</span><strong className="num">{card.totalIncomeFormatted}</strong></div>
                <div><span>Expenses</span><strong className="num">{card.totalExpensesFormatted}</strong></div>
                <div><span>Net Cash Flow</span><strong className="num">{card.netCashFlowFormatted}</strong></div>
                <div><span>Upcoming Bills</span><strong className="num">{card.upcomingObligationsFormatted}</strong></div>
              </div>
            </div>
          );
        }

        if (card.kind === 'recurring') {
          return (
            <div key={`rec-${idx}`} className="chat-result-card">
              <div className="chat-card-head">
                <strong>{card.title}</strong>
                <span className="chat-card-meta num">{card.totalMonthlyRecurringFormatted}/mo</span>
              </div>
              <ul className="chat-tx-list">
                {card.items?.map((r) => (
                  <li key={r.id}>
                    <div>
                      <strong>{r.merchant}</strong>
                      <span>
                        {r.kind} · {r.cadence === 'single_charge_seen' ? '1 charge seen' : r.cadence} · {r.confidence} confidence{r.lastPaidDate ? ` · last ${r.lastPaidDate}` : ''}
                      </span>
                    </div>
                    <span className="num">
                      {r.cadence === 'single_charge_seen' ? r.avgAmountFormatted : `${r.monthlyEstimateFormatted}/mo`}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          );
        }

        if (card.kind === 'goals') {
          return (
            <div key={`gl-${idx}`} className="chat-result-card">
              <div className="chat-card-head">
                <strong>{card.title}</strong>
                <span className="chat-card-meta num">
                  Avg surplus {card.inferredMonthlySavings?.avgMonthlySurplusFormatted}/mo
                </span>
              </div>
              {card.goalsConfigured ? (
                <div className="chat-budget-bars">
                  {card.goals.map((g) => (
                    <div key={g.id} className="chat-budget-item">
                      <div className="chat-budget-top">
                        <span>{g.name}</span>
                        <span className="num">{g.savedFormatted} / {g.targetFormatted} ({g.progressPct}%)</span>
                      </div>
                      <div className="dash-budget-track">
                        <div className="dash-budget-fill is-track" style={{ inlineSize: `${Math.min(100, g.progressPct)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="chat-card-note">{card.inferredMonthlySavings?.note}</p>
              )}
            </div>
          );
        }

        if (card.kind === 'anomalies') {
          return (
            <div key={`ano-${idx}`} className="chat-result-card">
              <div className="chat-card-head">
                <strong>{card.title}</strong>
                <span className="chat-card-meta">{card.anomalyCount} flagged</span>
              </div>
              <ul className="chat-tx-list">
                {card.anomalies?.map((a, i) => (
                  <li key={`${a.transactionId || i}`}>
                    <div>
                      <strong>{a.merchant}</strong>
                      <span>{a.date} · {a.reason}</span>
                    </div>
                    <span className="num">{a.amountFormatted}</span>
                  </li>
                ))}
              </ul>
              <p className="chat-card-note">{card.disclaimer}</p>
            </div>
          );
        }

        if (card.kind === 'profile') {
          return (
            <div key={`prof-${idx}`} className="chat-result-card">
              <div className="chat-card-head">
                <strong>{card.title}</strong>
                <span className="chat-verdict-pill is-good">Saved</span>
              </div>
              <div className="chat-kv-grid">
                <div><span>Available Bank Balance</span><strong className="num">{card.availableBankBalanceFormatted}</strong></div>
                <div><span>Ledger Balance</span><strong className="num">{card.ledgerBalanceFormatted}</strong></div>
                <div><span>Protected Reserve</span><strong className="num">{card.protectedReserveFormatted}</strong></div>
                <div><span>Monthly Income Est.</span><strong className="num">{card.monthlyIncomeEstimateFormatted}</strong></div>
              </div>
            </div>
          );
        }

        if (card.kind === 'forecast') {
          return (
            <div key={`fc-${idx}`} className="chat-result-card">
              <div className="chat-card-head">
                <strong>{card.title}</strong>
                <span className="chat-card-meta">{card.confidence} confidence</span>
              </div>
              <div className="chat-kv-grid">
                <div><span>Est. Income</span><strong className="num">{card.forecast?.monthlyProjectedIncomeFormatted}</strong></div>
                <div><span>Est. Spend</span><strong className="num">{card.forecast?.monthlyProjectedSpendFormatted}</strong></div>
                <div><span>Recurring</span><strong className="num">{card.forecast?.monthlyRecurringObligationsFormatted}</strong></div>
                <div><span>Projected Savings</span><strong className="num">{card.forecast?.monthlyProjectedSavingsFormatted}</strong></div>
              </div>
            </div>
          );
        }

        return null;
      })}
    </div>
  );
}
