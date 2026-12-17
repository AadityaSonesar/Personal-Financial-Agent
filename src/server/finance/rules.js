export const CATEGORIES = [
  'Income',
  'Groceries',
  'Housing & Utilities',
  'Food delivery',
  'Transport',
  'Subscriptions',
  'Shopping',
  'Healthcare',
  'Dining & Cafe',
  'Transfers',
  'Other',
];

const BUILTIN_RULES = [
  { pattern: /\b(salary|payroll|stipend|dividend|interest\s+credit|bonus|pfms)\b/i, merchant: 'Payroll / Income', category: 'Income', isRecurring: true },
  { pattern: /\b(blinkit|zepto|bigbasket|instamart|dmart|jiomart|country\s*delight|countrydel|more\s*megastore|reliance\s*fresh|nature'?s\s*basket)\b/i, merchant: (m) => titleCase(m), category: 'Groceries' },
  { pattern: /\b(swiggy|zomato|eatsure|magicpin|box8|faasos)\b/i, merchant: (m) => titleCase(m), category: 'Food delivery' },
  { pattern: /\b(bescom|mahadiscom|tata\s*power|adani\s*electricity|act\s*fibernet|airtel\s*fiber|jiofiber|indane|hp\s*gas|bharat\s*gas|nobroker|mygate|furlenco|mahanag|rent|maintenance|water\s*bill|electricity)\b/i, merchant: (m) => titleCase(m), category: 'Housing & Utilities', isRecurring: true },
  { pattern: /\b(uber|ola|rapido|namma\s*metro|bmrc|dmrc|irctc|railsbiupi|fastag|indian\s*oil|indianoil|hpcl|bpcl|shell|redbus|indigo|vistara|air\s*india)\b/i, merchant: (m) => titleCase(m), category: 'Transport' },
  { pattern: /\b(netflix|jio\s*hotstar|hotstar|jio\s*cinema|disney\+?|amazon\s*prime|prime\s*video|spotify|apple|youtube|playstore|google\s*play|google\s*one|icloud|sony\s*liv|zee5|jio\s*saavn|gaana|wynk|swiggy\s*one|zomato\s*gold|times\s*prime|audible|chatgpt|openai|claude|anthropic|perplexity|github|notion|cloudflare|adobe|canva|microsoft\s*365|dropbox|crunchyroll|cult\.?fit)\b/i, merchant: (m) => titleCase(m), category: 'Subscriptions', isRecurring: true },
  { pattern: /\b(amazon|flipkart|ekart|myntra|ajio|nykaa|meesho|croma|decathlon|ikea)\b/i, merchant: (m) => titleCase(m), category: 'Shopping' },
  { pattern: /\b(apollo|pharmeasy|1mg|tata\s*1mg|practo|medplus|hospital|clinic|pharmacy|diagnostics)\b/i, merchant: (m) => titleCase(m), category: 'Healthcare' },
  { pattern: /\b(starbucks|third\s*wave|blue\s*tokai|cafe\s*coffee|mcdonald|kfc|domino|pizza\s*hut|burger\s*king|sbarro|haldiram|barbeque)\b/i, merchant: (m) => titleCase(m), category: 'Dining & Cafe' },
  { pattern: /\b(neft|imps|rtgs|self\s*transfer|wallet\s*load|upilite)\b/i, merchant: 'Bank Transfer', category: 'Transfers' },
];

function titleCase(str) {
  return String(str ?? '')
    .trim()
    .split(/\s+/)
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1).toLowerCase() : ''))
    .join(' ');
}

export function cleanDescription(narration, fallback = 'Bank Transaction') {
  const cleaned = String(narration ?? '')
    .replace(/\[MASKED_[A-Z]+\]/g, '')
    .replace(/\b(UPI|NEFT|IMPS|POS|ACH|BIL|INB|MMT|PAY|REF|TXN|DR|CR|WDL|DEP|TFR)\b/gi, ' ')
    .replace(/[/\\|_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return fallback;
  return cleaned.slice(0, 80);
}

export function normalizeMerchantKey(narration) {
  const key = String(narration ?? '')
    .toLowerCase()
    .replace(/\[masked_[a-z]+\]/g, ' ')
    .replace(/\b(upi|neft|imps|pos|ach|bil|inb|mmt|pay|ref|txn|dr|cr|wdl|dep|tfr|transfer|payment|to|from)\b/g, ' ')
    .replace(/[^a-z\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return key.split(' ').slice(0, 3).join(' ').slice(0, 32);
}

export function classifyByRules(row, customRules = []) {
  const narration = String(row?.narration ?? '');
  const lower = narration.toLowerCase();

  for (const rule of customRules) {
    const pattern = String(rule?.pattern ?? '').trim().toLowerCase();
    if (!pattern) continue;
    if (lower.includes(pattern)) {
      return {
        matched: true,
        merchant: rule.merchant,
        category: CATEGORIES.includes(rule.category) ? rule.category : 'Other',
        description: cleanDescription(narration, rule.merchant),
        isRecurring: false,
        source: 'rule',
      };
    }
  }

  for (const rule of BUILTIN_RULES) {
    const m = narration.match(rule.pattern);
    if (m) {
      if (row.type === 'debit' && rule.category === 'Income') continue;
      if (row.type === 'credit' && rule.category !== 'Income' && rule.category !== 'Transfers') {
        continue;
      }
      const merchant = typeof rule.merchant === 'function' ? rule.merchant(m[1] || m[0]) : rule.merchant;
      return {
        matched: true,
        merchant,
        category: rule.category,
        description: cleanDescription(narration, merchant),
        isRecurring: Boolean(rule.isRecurring),
        source: 'rule',
      };
    }
  }

  return { matched: false };
}
