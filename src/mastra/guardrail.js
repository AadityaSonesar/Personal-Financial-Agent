import { maskPii } from '../lib/piiMasking.js';
import { computeBudgetStatus } from '../server/finance/metrics.js';

const POLICY_VIOLATION_RE =
  /\b(buy\s+stock|sell\s+stock|invest\s+in\s+(?:stocks?|equity|shares|nifty|sensex|crypto|bitcoin|mutual\s+funds?|etfs?)|initiate\s+payment|auto[\s-]?transfer\s+funds|execute\s+trade)\b/i;

const RUPEE_MENTION_RE = /₹\s*([\d,]+(?:\.\d+)?)/g;

function checkTextRupeeBounds(text, maxAllowedRupees, label, warnings) {
  if (!text) return;
  for (const m of text.matchAll(RUPEE_MENTION_RE)) {
    const val = Number.parseFloat(m[1].replace(/,/g, ''));
    if (Number.isFinite(val) && val > maxAllowedRupees) {
      warnings.push(`${label} cited ₹${val.toLocaleString('en-IN')}, exceeding 2x monthly cashflow ceiling.`);
    }
  }
}

export function runComplianceGuardrail({ metrics, habit, budgets, decisions }) {
  const warnings = [];
  let piiStrippedCount = 0;

  const sanitizeField = (text) => {
    const res = maskPii(String(text ?? ''));
    if (res.totalRedactions > 0) {
      piiStrippedCount += res.totalRedactions;
    }
    return res.maskedText.trim();
  };

  const latestIncome = metrics?.latestSummary?.incomePaise ?? 0;
  const latestExpense = metrics?.latestSummary?.expensePaise ?? 0;
  const maxCashflowPaise = Math.max(latestIncome, latestExpense, 100000);
  const maxCitedRupees = Math.round((maxCashflowPaise * 2) / 100);

  // 1. Sanitize & bound habit analysis
  const safeHeadline = sanitizeField(habit?.headline || 'Spending habit summary ready.');
  checkTextRupeeBounds(safeHeadline, maxCitedRupees, 'Habit headline', warnings);

  const safeInsights = Array.isArray(habit?.insights)
    ? habit.insights.map((ins) => {
        const title = sanitizeField(ins?.title);
        const detail = sanitizeField(ins?.detail);
        checkTextRupeeBounds(`${title} ${detail}`, maxCitedRupees, 'Habit insight', warnings);
        const tone = ['positive', 'warning', 'neutral'].includes(ins?.tone) ? ins.tone : 'neutral';
        return { title, detail, tone };
      })
    : [];

  // 2. Sanitize & deterministically verify budgets
  const breakdownMap = new Map(
    (metrics?.categoryBreakdown || []).map((c) => [c.category, c]),
  );

  const safeBudgets = Array.isArray(budgets)
    ? budgets.map((b) => {
        const catInfo = breakdownMap.get(b.category);
        const spentPaise = Number.isFinite(b.spentPaise) ? b.spentPaise : (catInfo?.latestMonthPaise ?? 0);
        const rawSuggested = Math.round(Number(b.suggestedPaise) || 0);
        const suggestedPaise = Math.max(50000, rawSuggested);
        if (rawSuggested < 50000) {
          warnings.push(`Budget for ${b.category} raised to ₹500 minimum.`);
        }
        const overridePaise = Number.isFinite(b.overridePaise) && b.overridePaise > 0 ? Math.round(b.overridePaise) : null;
        const effectiveCapPaise = overridePaise ?? suggestedPaise;
        const rationale = sanitizeField(b.rationale || `Based on recent ${b.category} spending.`);
        checkTextRupeeBounds(rationale, maxCitedRupees, `Budget (${b.category})`, warnings);

        return {
          ...b,
          spentPaise,
          suggestedPaise,
          overridePaise,
          status: computeBudgetStatus(spentPaise, effectiveCapPaise),
          rationale,
        };
      })
    : [];

  // 3. Policy filter, PII strip, and impact clamp for decisions
  const maxImpactPaise = Math.max(50000, Math.round((latestExpense || 100000) * 0.5));
  const safeDecisions = [];

  for (const d of Array.isArray(decisions) ? decisions : []) {
    const combined = `${d?.title ?? ''} ${d?.reason ?? ''}`;
    if (POLICY_VIOLATION_RE.test(combined)) {
      const msg = `Blocked non-advisory/payment suggestion: "${String(d?.title ?? '').slice(0, 60)}"`;
      console.warn('[ComplianceGuardrail]', msg);
      warnings.push(msg);
      continue;
    }

    const title = sanitizeField(d?.title);
    const reason = sanitizeField(d?.reason);
    if (!title) continue;

    checkTextRupeeBounds(`${title} ${reason}`, maxCitedRupees, 'Decision', warnings);

    const rawImpact = Math.round(Number(d?.impactPaise) || 0);
    const impactPaise = Math.max(10000, Math.min(maxImpactPaise, rawImpact));
    if (rawImpact !== impactPaise) {
      warnings.push(`Clamped impact for "${title.slice(0, 40)}" to [₹100, ₹${Math.round(maxImpactPaise / 100)}].`);
    }

    safeDecisions.push({
      ...d,
      title,
      reason,
      impactPaise,
    });
  }

  return {
    passed: warnings.length === 0 && piiStrippedCount === 0,
    warnings,
    piiStrippedCount,
    habit: {
      headline: safeHeadline,
      insights: safeInsights,
    },
    budgets: safeBudgets,
    decisions: safeDecisions,
  };
}
