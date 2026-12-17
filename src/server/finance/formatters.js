export function formatINR(paise) {
  const value = Math.round(Math.abs(Number(paise) || 0) / 100);
  return `₹${value.toLocaleString('en-IN')}`;
}

export function formatRupees(rupees) {
  const value = Math.round(Math.abs(Number(rupees) || 0));
  return `₹${value.toLocaleString('en-IN')}`;
}

export function formatSignedINR(paise) {
  const num = Number(paise) || 0;
  return `${num >= 0 ? '+' : '-'}${formatINR(num)}`;
}

export function toIsoDate(val) {
  if (val instanceof Date) return val.toISOString().slice(0, 10);
  return String(val ?? '').slice(0, 10);
}

export function getMonthKey(isoDate) {
  const s = toIsoDate(isoDate);
  return /^\d{4}-\d{2}/.test(s) ? s.slice(0, 7) : '';
}

export function formatMonthLabel(monthKey) {
  if (!/^\d{4}-\d{2}$/.test(String(monthKey || ''))) return String(monthKey || '');
  const [y, m] = monthKey.split('-').map(Number);
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${names[(m || 1) - 1]} ${y}`;
}

export function getMonthBounds(monthKey) {
  const [y, m] = String(monthKey).split('-').map(Number);
  const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const mm = String(m).padStart(2, '0');
  return {
    startDate: `${y}-${mm}-01`,
    endDate: `${y}-${mm}-${String(lastDay).padStart(2, '0')}`,
    daysInMonth: lastDay,
  };
}

export function getPreviousMonthKey(monthKey) {
  const [y, m] = String(monthKey).split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 2, 1));
  return dt.toISOString().slice(0, 7);
}

export function addDaysIso(isoDate, deltaDays) {
  const [y, m, d] = toIsoDate(isoDate).split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return dt.toISOString().slice(0, 10);
}

export function daysBetweenIso(isoA, isoB) {
  const [ya, ma, da] = toIsoDate(isoA).split('-').map(Number);
  const [yb, mb, db] = toIsoDate(isoB).split('-').map(Number);
  const a = Date.UTC(ya, (ma || 1) - 1, da || 1);
  const b = Date.UTC(yb, (mb || 1) - 1, db || 1);
  return Math.round((b - a) / 86400000);
}

export function getRelativeDateRange(period, anchorIso) {
  const anchor = toIsoDate(anchorIso) || new Date().toISOString().slice(0, 10);
  const monthKey = getMonthKey(anchor);
  const year = anchor.slice(0, 4);

  switch (String(period || '').toLowerCase()) {
    case 'today':
      return { startDate: anchor, endDate: anchor, label: anchor };
    case 'last_7_days':
    case 'this_week': {
      const startDate = addDaysIso(anchor, -6);
      return { startDate, endDate: anchor, label: `${startDate} to ${anchor}` };
    }
    case 'last_week': {
      const endDate = addDaysIso(anchor, -7);
      const startDate = addDaysIso(endDate, -6);
      return { startDate, endDate, label: `${startDate} to ${endDate}` };
    }
    case 'this_month': {
      const b = getMonthBounds(monthKey);
      return { startDate: b.startDate, endDate: b.endDate, label: formatMonthLabel(monthKey) };
    }
    case 'last_month': {
      const prev = getPreviousMonthKey(monthKey);
      const b = getMonthBounds(prev);
      return { startDate: b.startDate, endDate: b.endDate, label: formatMonthLabel(prev) };
    }
    case 'this_year':
      return { startDate: `${year}-01-01`, endDate: `${year}-12-31`, label: year };
    case 'last_30_days': {
      const startDate = addDaysIso(anchor, -29);
      return { startDate, endDate: anchor, label: `${startDate} to ${anchor}` };
    }
    case 'last_90_days': {
      const startDate = addDaysIso(anchor, -89);
      return { startDate, endDate: anchor, label: `${startDate} to ${anchor}` };
    }
    default:
      return null;
  }
}

export function inferPaymentMode(description, source = '') {
  const text = `${description ?? ''} ${source ?? ''}`.toUpperCase();
  if (/\bATM\b|CASH\s*WDL/.test(text)) return 'ATM';
  if (/\bUPI\b|UPILITE|GPAY|PHONEPE|PAYTM/.test(text)) return 'UPI';
  if (/\bNEFT\b/.test(text)) return 'NEFT';
  if (/\bIMPS\b/.test(text)) return 'IMPS';
  if (/\bRTGS\b/.test(text)) return 'RTGS';
  if (/\b(DEBIT\s*CARD|CREDIT\s*CARD|POS|VISA|MASTERCARD|RUPAY)\b/.test(text)) return 'Card';
  if (/\b(ACH|ECS|NACH|AUTOPAY|AUTO[\s-]?DEBIT|MANDATE)\b/.test(text)) return 'Auto-Debit';
  if (/\bTFR\b|BANK\s*TRANSFER/.test(text)) return 'Bank Transfer';
  return null;
}

export function classifyTransferOrAdjustment(tx) {
  const desc = String(tx?.description ?? '').toLowerCase();
  const cat = String(tx?.category ?? '').toLowerCase();
  const merch = String(tx?.merchant ?? '').toLowerCase();
  const isCredit = String(tx?.type ?? '').toLowerCase() === 'credit';
  const combined = `${desc} ${merch}`;

  const isInternalTransfer =
    /\b(self\s*transfer|own\s*account|internal\s*transfer|transfer\s*to\s*self|wallet\s*load|sweep\s*in|sweep\s*out)\b/.test(
      combined,
    ) ||
    (cat === 'transfers' && /\b(self|own|savings\s*a\/c|wallet)\b/.test(combined));

  const isCreditCardRepayment =
    !isCredit &&
    /\b(credit\s*card\s*(?:bill|payment|repayment|dues)|cc\s*bill|cred\s*club|card\s*bill\s*pay)\b/.test(combined);

  const isRefundOrReversal =
    isCredit &&
    /\b(refund|reversal|reversed|cashback|chargeback|failed\s*txn\s*rev)\b/.test(combined);

  return {
    isInternalTransfer,
    isCreditCardRepayment,
    isRefundOrReversal,
    excludeFromConsumption: isInternalTransfer || isCreditCardRepayment,
    excludeFromEarnedIncome: isInternalTransfer || isRefundOrReversal,
  };
}
