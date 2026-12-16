const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const SLICE_KEYS = ['green', 'red', 'yellow', 'blue', 'muted'];

const formatINR = (n) => `₹${Math.round(Math.abs(n)).toLocaleString('en-IN')}`;

function toIsoDate(val) {
  if (val instanceof Date) return val.toISOString().slice(0, 10);
  return String(val ?? '').slice(0, 10);
}

function parseUtcDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1));
}

function addUtcDays(iso, deltaDays) {
  const dt = parseUtcDate(iso);
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return dt.toISOString().slice(0, 10);
}

function formatDayShort(iso) {
  const dt = parseUtcDate(iso);
  return `${MONTH_SHORT[dt.getUTCMonth()]} ${dt.getUTCDate()}`;
}

function formatDisplayDate(iso) {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

function capitalize(str) {
  const s = String(str ?? '').trim();
  return s ? s[0].toUpperCase() + s.slice(1).toLowerCase() : 'Completed';
}

function formatTick(val) {
  if (val >= 1000) {
    const k = val / 1000;
    return Number.isInteger(k) ? `${k}k` : `${k.toFixed(1)}k`;
  }
  return String(Math.round(val));
}

function buildScale(points) {
  const peak = points.reduce((acc, p) => Math.max(acc, p.income, p.expense), 0);
  const step = peak > 20000 ? 5000 : peak > 5000 ? 2500 : 500;
  const max = Math.max(1000, Math.ceil((peak * 1.1) / step) * step);
  const ticks = [1, 0.8, 0.6, 0.4, 0.2].map((ratio) => formatTick(Math.round(max * ratio)));
  return { max, ticks };
}

function formatPctDelta(curr, prev) {
  if (prev === 0) {
    if (curr === 0) return { label: '0.0%', num: 0 };
    return { label: '+100.0%', num: 100 };
  }
  const pct = ((curr - prev) / Math.abs(prev)) * 100;
  const sign = pct >= 0 ? '+' : '';
  return { label: `${sign}${pct.toFixed(1)}%`, num: pct };
}

function computeSeriesDelta(points) {
  if (points.length < 2) return '+0.0%';
  const mid = Math.floor(points.length / 2);
  const earlierNet = points.slice(0, mid).reduce((s, p) => s + (p.income - p.expense), 0);
  const recentNet = points.slice(mid).reduce((s, p) => s + (p.income - p.expense), 0);
  return formatPctDelta(recentNet, earlierNet).label;
}

function computeHealthScore(income, expense) {
  if (income <= 0) return expense === 0 ? 60 : 35;
  const savingsRate = (income - expense) / income;
  return Math.round(Math.max(20, Math.min(100, 42 + savingsRate * 85)));
}

export function buildDashboardViewModel(rows, { includeTransactions = true } = {}) {
  if (!Array.isArray(rows) || rows.length === 0) {
    return {
      hasData: false,
      kpis: [],
      growthSeries: {},
      expenseCategories: [],
      transactions: [],
      summary: { totalCount: 0, latestMonthLabel: '', categories: [] },
    };
  }

  const normalized = rows
    .map((r, idx) => {
      const iso = toIsoDate(r.date);
      const amount = Math.round(Number(r.amountPaise ?? 0) / 100);
      const isCredit = String(r.type ?? '').toLowerCase() === 'credit';
      return {
        id: String(r.id ?? idx + 1),
        iso,
        month: iso.slice(0, 7),
        date: formatDisplayDate(iso),
        desc: r.description || r.merchant || 'Transaction',
        category: r.category || 'Uncategorized',
        type: isCredit ? 'Credit' : 'Debit',
        isCredit,
        amount,
        party: r.merchant || '—',
        status: capitalize(r.status || 'completed'),
      };
    })
    .sort((a, b) => b.iso.localeCompare(a.iso));

  // Monthly buckets (chronological)
  const monthMap = new Map();
  for (const tx of [...normalized].reverse()) {
    let bucket = monthMap.get(tx.month);
    if (!bucket) {
      bucket = { month: tx.month, income: 0, expense: 0 };
      monthMap.set(tx.month, bucket);
    }
    if (tx.isCredit) bucket.income += tx.amount;
    else bucket.expense += tx.amount;
  }

  const allMonths = Array.from(monthMap.values()).sort((a, b) => a.month.localeCompare(b.month));
  let runningBalance = 0;
  const enrichedMonths = allMonths.map((m) => {
    runningBalance += m.income - m.expense;
    return {
      ...m,
      balance: runningBalance,
      health: computeHealthScore(m.income, m.expense),
    };
  });

  const recentMonths = enrichedMonths.slice(-6);
  const latest = recentMonths[recentMonths.length - 1];
  const prev = recentMonths.length > 1 ? recentMonths[recentMonths.length - 2] : latest;

  const balDelta = formatPctDelta(latest.balance, prev.balance);
  const expDelta = formatPctDelta(latest.expense, prev.expense);
  const incDelta = formatPctDelta(latest.income, prev.income);
  const healthDiff = latest.health - prev.health;

  const kpis = [
    {
      id: 'balance',
      label: 'Balance',
      value: formatINR(latest.balance),
      delta: balDelta.label,
      positive: balDelta.num >= 0,
      tone: 'green',
      history: recentMonths.map((m) => m.balance),
    },
    {
      id: 'expenses',
      label: 'Expenses',
      value: formatINR(latest.expense),
      delta: expDelta.label,
      positive: expDelta.num <= 0,
      tone: 'red',
      history: recentMonths.map((m) => m.expense),
    },
    {
      id: 'income',
      label: 'Income',
      value: formatINR(latest.income),
      delta: incDelta.label,
      positive: incDelta.num >= 0,
      tone: 'green',
      history: recentMonths.map((m) => m.income),
    },
    {
      id: 'health',
      label: 'Financial Health',
      value: `${latest.health} / 100`,
      delta: `${healthDiff >= 0 ? '+' : ''}${healthDiff} pts`,
      positive: healthDiff >= 0,
      tone: 'green',
      history: recentMonths.map((m) => m.health),
    },
  ];

  // Anchor 7d and 1m windows at the latest transaction date
  const anchorIso = normalized[0].iso;

  const points7d = Array.from({ length: 7 }, (_, i) => {
    const iso = addUtcDays(anchorIso, i - 6);
    const dt = parseUtcDate(iso);
    let income = 0;
    let expense = 0;
    for (const tx of normalized) {
      if (tx.iso === iso) {
        if (tx.isCredit) income += tx.amount;
        else expense += tx.amount;
      }
    }
    return {
      label: WEEKDAYS[dt.getUTCDay()],
      full: formatDayShort(iso),
      income,
      expense,
    };
  });

  const points1m = Array.from({ length: 7 }, (_, i) => {
    const endOffset = (i - 6) * 5;
    const startIso = addUtcDays(anchorIso, endOffset - 4);
    const endIso = addUtcDays(anchorIso, endOffset);
    let income = 0;
    let expense = 0;
    for (const tx of normalized) {
      if (tx.iso >= startIso && tx.iso <= endIso) {
        if (tx.isCredit) income += tx.amount;
        else expense += tx.amount;
      }
    }
    return {
      label: `W${i + 1}`,
      full: `${formatDayShort(startIso)} – ${formatDayShort(endIso)}`,
      income,
      expense,
    };
  });

  const points3m = recentMonths.map((m) => {
    const [y, mm] = m.month.split('-').map(Number);
    const idx = (mm || 1) - 1;
    return {
      label: MONTH_SHORT[idx],
      full: `${MONTH_FULL[idx]} ${y}`,
      income: m.income,
      expense: m.expense,
    };
  });

  const growthSeries = {
    '7d': { delta: computeSeriesDelta(points7d), ...buildScale(points7d), points: points7d },
    '1m': { delta: computeSeriesDelta(points1m), ...buildScale(points1m), points: points1m },
    '3m': { delta: computeSeriesDelta(points3m), ...buildScale(points3m), points: points3m },
  };

  // Expense breakdown for latest month (fallback to all debits if latest month has none)
  let debitRows = normalized.filter((tx) => !tx.isCredit && tx.month === latest.month);
  if (debitRows.length === 0) debitRows = normalized.filter((tx) => !tx.isCredit);

  const catTotals = new Map();
  for (const tx of debitRows) {
    catTotals.set(tx.category, (catTotals.get(tx.category) ?? 0) + tx.amount);
  }

  const sortedCats = Array.from(catTotals.entries())
    .map(([name, amount]) => ({ name, amount }))
    .sort((a, b) => b.amount - a.amount);

  const nonOtherCats = sortedCats.filter((c) => c.name !== 'Other');
  const existingOtherAmount = sortedCats
    .filter((c) => c.name === 'Other')
    .reduce((s, c) => s + c.amount, 0);

  let groupedCats;
  if (sortedCats.length <= 5) {
    groupedCats = sortedCats;
  } else {
    const topFour = nonOtherCats.slice(0, 4);
    const tailAmount =
      nonOtherCats.slice(4).reduce((s, c) => s + c.amount, 0) + existingOtherAmount;
    groupedCats =
      tailAmount > 0
        ? [...topFour, { name: 'Other', amount: tailAmount }]
        : topFour;
  }

  const totalCatSpend = groupedCats.reduce((s, c) => s + c.amount, 0) || 1;
  const rawCats = groupedCats.map((c, idx) => ({
    name: c.name,
    amount: c.amount,
    pct: Math.round((c.amount / totalCatSpend) * 100),
    key: SLICE_KEYS[idx % SLICE_KEYS.length],
  }));

  if (rawCats.length > 0) {
    const pctSum = rawCats.reduce((s, c) => s + c.pct, 0);
    rawCats[0].pct = Math.max(0, rawCats[0].pct + (100 - pctSum));
  }

  const distinctCategories = Array.from(new Set(normalized.map((tx) => tx.category)));
  const [ly, lm] = latest.month.split('-').map(Number);

  return {
    hasData: true,
    kpis,
    growthSeries,
    expenseCategories: rawCats,
    transactions: includeTransactions
      ? normalized.map(({ id, date, iso, desc, category, type, amount, party, status }) => ({
          id,
          date,
          iso,
          desc,
          category,
          type,
          amount,
          party,
          status,
        }))
      : [],
    summary: {
      totalCount: normalized.length,
      latestMonthLabel: `${MONTH_SHORT[(lm || 1) - 1]} ${ly}`,
      categories: distinctCategories,
    },
  };
}
