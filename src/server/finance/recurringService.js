import {
  classifyTransferOrAdjustment,
  daysBetweenIso,
  formatINR,
  getMonthKey,
  toIsoDate,
} from './formatters.js';
import { normalizeMerchantKey } from './rules.js';

const KNOWN_SUBSCRIPTION_BRANDS = [
  [/\bjio\s*hotstar\b|\bhotstar\b|\bdisney\s*\+?\s*hotstar\b/i, 'JioHotstar'],
  [/\bjio\s*cinema\b/i, 'JioCinema'],
  [/\bnetflix\b/i, 'Netflix'],
  [/\bspotify\b/i, 'Spotify'],
  [/\bamazon\s*prime\b|\bprime\s*video\b/i, 'Amazon Prime'],
  [/\byoutube\s*(?:premium|music)?\b/i, 'YouTube'],
  [/\bapple\s*(?:music|tv|one|arcade|news|fitness|store|bill)\b|\bapple\.com\/bill\b|\bicloud\b/i, 'Apple / iCloud'],
  [/\bgoogle\s*one\b/i, 'Google One'],
  [/\bgoogle\s*play\b|\bplaystore\b/i, 'Google Play'],
  [/\bsony\s*liv\b/i, 'SonyLIV'],
  [/\bzee5\b/i, 'ZEE5'],
  [/\bjio\s*saavn\b/i, 'JioSaavn'],
  [/\bgaana\b/i, 'Gaana'],
  [/\bwynk\b/i, 'Wynk'],
  [/\bswiggy\s*one\b/i, 'Swiggy One'],
  [/\bzomato\s*gold\b/i, 'Zomato Gold'],
  [/\btimes\s*prime\b/i, 'Times Prime'],
  [/\baudible\b/i, 'Audible'],
  [/\bchatgpt\b|\bopenai\b/i, 'ChatGPT / OpenAI'],
  [/\bclaude\b|\banthropic\b/i, 'Claude / Anthropic'],
  [/\bperplexity\b/i, 'Perplexity'],
  [/\bgithub\b/i, 'GitHub'],
  [/\bnotion\b/i, 'Notion'],
  [/\bcloudflare\b/i, 'Cloudflare'],
  [/\badobe\b/i, 'Adobe'],
  [/\bcanva\b/i, 'Canva'],
  [/\bmicrosoft\s*365\b|\boffice\s*365\b/i, 'Microsoft 365'],
  [/\bdropbox\b/i, 'Dropbox'],
  [/\bcrunchyroll\b/i, 'Crunchyroll'],
  [/\bcult\.?fit\b/i, 'Cult.fit'],
  [/\blinkedin\s*premium\b/i, 'LinkedIn Premium'],
];

const SUBSCRIPTION_RE =
  /\b(netflix|jio\s*hotstar|hotstar|jio\s*cinema|disney\+?|amazon\s*prime|prime\s*video|spotify|apple\s*(?:music|tv|one|arcade|news|fitness|store|bill)|youtube|jiohotstar|playstore|google\s*play|google\s*one|icloud|sony\s*liv|zee5|jio\s*saavn|gaana|wynk|swiggy\s*one|zomato\s*gold|times\s*prime|audible|chatgpt|openai|claude|anthropic|perplexity|github|notion|cloudflare|adobe|canva|microsoft\s*365|dropbox|crunchyroll|cult\.?fit|linkedin\s*premium|subscription)\b/i;
const UTILITY_RE =
  /\b(bescom|mahadiscom|tata\s*power|adani\s*electricity|electricity|power|water\s*bill|indane|hp\s*gas|bharat\s*gas|fiber|fibernet|airtel|jiofiber|broadband|mobile\s*postpaid)\b/i;
const RENT_RE = /\b(rent|residency|maintenance|housing|nobroker|mygate|society)\b/i;
const EMI_RE = /\b(emi|loan|instalment|installment|bajaj\s*finserv|hdfc\s*ltd|home\s*loan|car\s*loan|personal\s*loan|nach\s*loan)\b/i;

function resolveSubscriptionBrand(merchant, description) {
  const combined = `${merchant ?? ''} ${description ?? ''}`;
  for (const [re, label] of KNOWN_SUBSCRIPTION_BRANDS) {
    if (re.test(combined)) return label;
  }
  return null;
}

function resolveDisplayMerchant(tx, subBrand) {
  if (subBrand) return subBrand;
  const merch = String(tx?.merchant ?? '').trim();
  if (merch && !/^(merchant|bank\s*transaction|upi|card|unknown)$/i.test(merch)) {
    return merch;
  }
  const desc = String(tx?.description ?? '').trim();
  return desc ? desc.slice(0, 48) : 'Merchant';
}

function classifyRecurringKind(merchant, category, description, isTransfer) {
  const combined = `${merchant ?? ''} ${category ?? ''} ${description ?? ''}`;
  if (EMI_RE.test(combined)) return 'emi_loan';
  if (RENT_RE.test(combined)) return 'rent';
  if (SUBSCRIPTION_RE.test(combined) || String(category || '').toLowerCase() === 'subscriptions') {
    return 'subscription';
  }
  if (UTILITY_RE.test(combined)) return 'utility';
  if (isTransfer || String(category || '').toLowerCase() === 'transfers') return 'repeated_transfer';
  return 'recurring_expense';
}

function detectCadence(dates) {
  if (dates.length < 2) return { cadence: 'unknown', avgIntervalDays: null, regularInterval: false };
  const sorted = [...dates].sort();
  const intervals = [];
  for (let i = 1; i < sorted.length; i += 1) {
    intervals.push(daysBetweenIso(sorted[i - 1], sorted[i]));
  }
  const avg = intervals.reduce((s, d) => s + d, 0) / intervals.length;
  if (avg >= 25 && avg <= 36) return { cadence: 'monthly', avgIntervalDays: Math.round(avg), regularInterval: true };
  if (avg >= 6 && avg <= 8) return { cadence: 'weekly', avgIntervalDays: Math.round(avg), regularInterval: true };
  if (avg >= 80 && avg <= 100) return { cadence: 'quarterly', avgIntervalDays: Math.round(avg), regularInterval: true };
  if (avg >= 345 && avg <= 385) return { cadence: 'annual', avgIntervalDays: Math.round(avg), regularInterval: true };
  return { cadence: 'irregular', avgIntervalDays: Math.round(avg), regularInterval: false };
}

function amountsAreConsistent(amounts) {
  if (amounts.length <= 1) return true;
  const avg = amounts.reduce((s, a) => s + a, 0) / amounts.length;
  if (avg <= 0) return false;
  return amounts.every((a) => Math.abs(a - avg) <= Math.max(5000, avg * 0.18));
}

export async function getRecurringPayments(repo, userId, { includeTransfers = false } = {}) {
  const [allTxs, configuredObligations] = await Promise.all([
    repo.getAllUserTransactions(userId),
    repo.getObligations(userId),
  ]);

  const debitTxs = allTxs.filter((t) => String(t.type || 'debit').toLowerCase() === 'debit');
  const groups = new Map();

  for (const tx of debitTxs) {
    const adj = classifyTransferOrAdjustment(tx);
    if (!includeTransfers && adj.isInternalTransfer) continue;

    const subBrand = resolveSubscriptionBrand(tx.merchant, tx.description);
    const displayMerchant = resolveDisplayMerchant(tx, subBrand);
    const merchantNorm =
      (subBrand ? subBrand.toLowerCase() : null) ||
      normalizeMerchantKey(tx.merchant || tx.description || '') ||
      displayMerchant.toLowerCase();
    if (!merchantNorm) continue;

    const effectiveCategory =
      subBrand || String(tx.category || '').toLowerCase() === 'subscriptions'
        ? 'Subscriptions'
        : tx.category || 'Other';

    const key = `${merchantNorm}::${effectiveCategory.toLowerCase()}`;
    let group = groups.get(key);
    if (!group) {
      group = {
        key,
        merchant: displayMerchant,
        category: effectiveCategory,
        isKnownSubBrand: Boolean(subBrand),
        isTransfer: adj.isInternalTransfer || effectiveCategory.toLowerCase() === 'transfers',
        items: [],
      };
      groups.set(key, group);
    }
    group.items.push(tx);
  }

  const detected = [];
  for (const g of groups.values()) {
    const distinctMonths = new Set(g.items.map((t) => getMonthKey(t.date)).filter(Boolean));
    const hasExplicitRecurring = g.items.some((t) => Boolean(t.isRecurring));
    const combinedText = `${g.merchant} ${g.items.map((i) => i.description).join(' ')}`;
    const matchesSubPattern = g.isKnownSubBrand || SUBSCRIPTION_RE.test(combinedText);
    const isSubCategory = g.category.toLowerCase() === 'subscriptions';
    const matchesStrongPattern =
      matchesSubPattern ||
      UTILITY_RE.test(combinedText) ||
      RENT_RE.test(combinedText) ||
      EMI_RE.test(combinedText);

    // Evidence guard: multi-month repeats, explicit recurring, OR recognized/categorized subscription brand
    const hasAdequateEvidence =
      distinctMonths.size >= 2 ||
      matchesSubPattern ||
      isSubCategory ||
      (hasExplicitRecurring && (g.items.length >= 2 || matchesStrongPattern));
    if (!hasAdequateEvidence) continue;

    const amounts = g.items.map((t) => Math.round(Number(t.amountPaise) || 0));
    const dates = g.items.map((t) => toIsoDate(t.date)).filter(Boolean).sort();
    const cadenceInfo = detectCadence(dates);
    const amountConsistent = amountsAreConsistent(amounts);

    const totalPaise = amounts.reduce((s, a) => s + a, 0);
    const avgAmountPaise = Math.round(totalPaise / Math.max(1, amounts.length));
    const kind = classifyRecurringKind(g.merchant, g.category, g.items[0]?.description, g.isTransfer);

    let cadence = cadenceInfo.cadence;
    if (cadence === 'unknown') {
      if (distinctMonths.size === 1 && !hasExplicitRecurring && (matchesSubPattern || isSubCategory)) {
        cadence = 'single_charge_seen';
      } else if (hasExplicitRecurring) {
        cadence = 'monthly';
      }
    }

    const monthlyEquivalentPaise =
      cadence === 'annual'
        ? Math.round(avgAmountPaise / 12)
        : cadence === 'quarterly'
          ? Math.round(avgAmountPaise / 3)
          : cadence === 'weekly'
            ? Math.round(avgAmountPaise * 4.33)
            : cadence === 'single_charge_seen'
              ? avgAmountPaise
              : Math.round(totalPaise / Math.max(1, distinctMonths.size));

    let confidence = 'low';
    if (
      (distinctMonths.size >= 3 && amountConsistent) ||
      (distinctMonths.size >= 2 && cadenceInfo.regularInterval && amountConsistent)
    ) {
      confidence = 'high';
    } else if (distinctMonths.size >= 2 || matchesSubPattern || (hasExplicitRecurring && matchesStrongPattern)) {
      confidence = 'medium';
    }

    detected.push({
      id: `rec-${g.key}`,
      merchant: g.merchant,
      category: g.category,
      kind,
      cadence,
      confidence,
      occurrences: g.items.length,
      monthsSeen: distinctMonths.size,
      avgAmountPaise,
      avgAmountFormatted: formatINR(avgAmountPaise),
      monthlyEstimatePaise: monthlyEquivalentPaise,
      monthlyEstimateFormatted: formatINR(monthlyEquivalentPaise),
      lastPaidDate: dates[dates.length - 1] || null,
      supportingTransactions: g.items.slice(0, 5).map((t) => ({
        id: String(t.id),
        date: toIsoDate(t.date),
        amountPaise: Math.round(Number(t.amountPaise) || 0),
        amountFormatted: formatINR(t.amountPaise),
        description: t.description || t.merchant,
      })),
    });
  }

  detected.sort((a, b) => b.monthlyEstimatePaise - a.monthlyEstimatePaise);

  const normalizedDeclared = (configuredObligations || []).map((ob) => ({
    id: String(ob.id),
    name: ob.name,
    category: ob.category,
    amountPaise: Math.round(Number(ob.amountPaise) || 0),
    amountFormatted: formatINR(ob.amountPaise),
    frequency: ob.frequency || 'monthly',
    dueDay: ob.dueDay ?? null,
    nextDueDate: ob.nextDueDate ? toIsoDate(ob.nextDueDate) : null,
    isEmi: Boolean(ob.isEmi),
    remainingMonths: ob.remainingMonths ?? null,
    interestRatePct: ob.interestRateBps != null ? ob.interestRateBps / 100 : null,
    source: 'user_configured',
  }));

  // Deduplicate detected recurring items against configured obligations
  const declaredKeys = new Set(normalizedDeclared.map((o) => normalizeMerchantKey(o.name)));
  const uniqueDetected = detected.filter((d) => !declaredKeys.has(normalizeMerchantKey(d.merchant)));

  const totalMonthlyDetectedPaise = detected.reduce((s, d) => s + d.monthlyEstimatePaise, 0);
  const totalMonthlyDeclaredPaise = normalizedDeclared.reduce((s, d) => s + d.amountPaise, 0);
  const combinedMonthlyPaise =
    totalMonthlyDeclaredPaise + uniqueDetected.reduce((s, d) => s + d.monthlyEstimatePaise, 0);

  const subscriptions = detected.filter((d) => d.kind === 'subscription');
  const subscriptionTotalPaise = subscriptions.reduce((s, item) => s + item.monthlyEstimatePaise, 0);

  const emisAndDebt = [
    ...normalizedDeclared.filter((o) => o.isEmi),
    ...uniqueDetected.filter((d) => d.kind === 'emi_loan'),
  ];
  const totalMonthlyEmiPaise = emisAndDebt.reduce(
    (s, item) => s + (item.monthlyEstimatePaise ?? item.amountPaise ?? 0),
    0,
  );

  return {
    hasData: detected.length > 0 || normalizedDeclared.length > 0,
    recurringPayments: detected,
    configuredObligations: normalizedDeclared,
    subscriptions,
    subscriptionTotalPaise,
    subscriptionTotalFormatted: formatINR(subscriptionTotalPaise),
    utilitiesAndRent: detected.filter((d) => d.kind === 'utility' || d.kind === 'rent'),
    emisAndDebt,
    totalMonthlyRecurringPaise: combinedMonthlyPaise,
    totalMonthlyRecurringFormatted: formatINR(combinedMonthlyPaise),
    totalMonthlyDetectedPaise,
    totalMonthlyEmiPaise,
    totalMonthlyEmiFormatted: formatINR(totalMonthlyEmiPaise),
    note:
      emisAndDebt.length > 0
        ? 'EMI figures reflect recurring payment amounts only; outstanding loan principal is not inferred from transaction debits alone.'
        : null,
  };
}
