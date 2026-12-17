const MONTHS = {
  jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06',
  jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12',
};

const PII_RULES = [
  { key: 'email', regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, replacement: '[MASKED_EMAIL]' },
  { key: 'upi', regex: /\b[A-Za-z0-9._-]+@[A-Za-z0-9]{2,}\b/g, replacement: '[MASKED_UPI]' },
  { key: 'pan', regex: /\b[A-Z]{5}\d{4}[A-Z]\b/g, replacement: '[MASKED_PAN]' },
  { key: 'ifsc', regex: /\b[A-Z]{4}0[A-Z0-9]{6}\b/g, replacement: '[MASKED_IFSC]' },
  { key: 'card', regex: /\b(?:\d{4}[\s-]){3}\d{4}\b/g, replacement: '[MASKED_CARD]' },
  {
    key: 'header',
    regex: /((?:Account\s*(?:Holder|Name|No\.?|Number)|Customer\s*(?:Name|ID)|Holder\s*Name|CIF(?:\s*(?:No\.?|Number))?|CRN|CKYC(?:\s*(?:No\.?|Number))?|Address|Nominee(?:\s*Name)?|Mobile(?:\s*(?:No\.?|Number))?|Email(?:\s*ID)?|IFSC?(?:\s*Code)?|MICR(?:\s*Code)?|Branch\s*Name)\s*[:\-]\s*)([^\r\n]+)/gi,
    replacement: '$1[MASKED_ID]',
  },
  { key: 'phone', regex: /(?:\+91[\s-]?|\b91[\s-])[6-9]\d{9}\b|\b[6-9]\d{9}\b/g, replacement: '[MASKED_PHONE]' },
  { key: 'account', regex: /\b\d{9,18}\b/g, replacement: '[MASKED_ACCT]' },
];

export function maskPii(rawText) {
  let maskedText = String(rawText ?? '');
  const counts = {
    email: 0,
    upi: 0,
    pan: 0,
    ifsc: 0,
    card: 0,
    header: 0,
    phone: 0,
    account: 0,
  };

  for (const rule of PII_RULES) {
    maskedText = maskedText.replace(rule.regex, (...args) => {
      counts[rule.key] += 1;
      if (rule.key === 'header') {
        return `${args[1]}[MASKED_ID]`;
      }
      return rule.replacement;
    });
  }

  const totalRedactions = Object.values(counts).reduce((sum, n) => sum + n, 0);
  return { maskedText, counts, totalRedactions };
}

function parseStatementDate(line) {
  const cleaned = String(line ?? '').replace(/^[|¦\[\]\s]+/, '');
  if (/^\d{1,4}[-/.]\d{1,2}[-/.]\d{1,4}\s+to\s+\d{1,4}[-/.]\d{1,2}[-/.]\d{1,4}/i.test(cleaned)) {
    return null;
  }

  // YYYY-MM-DD or YYYY/MM/DD
  let m = cleaned.match(/^(\d{4})[-/.](\d{2})[-/.](\d{2})\b/);
  if (m) {
    return { iso: `${m[1]}-${m[2]}-${m[3]}`, rest: cleaned.slice(m[0].length) };
  }

  // DD/MM/YYYY, DD-MM-YYYY, DD.MM.YYYY, or DD/MM/YY
  m = cleaned.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})\b/);
  if (m) {
    const day = m[1].padStart(2, '0');
    const month = m[2].padStart(2, '0');
    const year = m[3].length === 2 ? `20${m[3]}` : m[3];
    if (Number(month) >= 1 && Number(month) <= 12 && Number(day) >= 1 && Number(day) <= 31) {
      return { iso: `${year}-${month}-${day}`, rest: cleaned.slice(m[0].length) };
    }
  }

  // OCR-mangled DD/MM/YYYY where '/' became space or '1' (e.g. "27 1112026", "27 11 2026", "2711 2026", "27112026")
  m = cleaned.match(/^(\d{2})[\s1]?(\d{2})[\s1]?(20\d{2})\b/);
  if (m) {
    const dayNum = Number(m[1]);
    const monthNum = Number(m[2]);
    if (monthNum >= 1 && monthNum <= 12 && dayNum >= 1 && dayNum <= 31) {
      return { iso: `${m[3]}-${m[2]}-${m[1]}`, rest: cleaned.slice(m[0].length) };
    }
  }

  // DD Mon YYYY or DD-Mon-YYYY
  m = cleaned.match(/^(\d{1,2})[\s-](Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*[\s-](\d{2,4})\b/i);
  if (m) {
    const day = m[1].padStart(2, '0');
    const month = MONTHS[m[2].toLowerCase().slice(0, 3)];
    const year = m[3].length === 2 ? `20${m[3]}` : m[3];
    if (month) {
      return { iso: `${year}-${month}-${day}`, rest: cleaned.slice(m[0].length) };
    }
  }

  return null;
}

const FOOTER_RE = /^(?:page\s*no\.?\s*\d+|page\s+\d+\s+of\s+\d+)\b/i;
const DISCLAIMER_RE = /(?:please\s+do\s+not\s+share|if\s+your\s+account\s+is\s+operated|this\s+is\s+a\s+computer\s+generated)/i;
const SUMMARY_LINE_RE = /\b(opening\s+balance|closing\s+balance|statement\s+summary|brought\s+forward|carried\s+forward|dr\s+count|cr\s+count|total\s+debits|total\s+credits)\b/i;
const CREDIT_KEYWORD_RE = /\b(DEP\s+TFR|CEMTEX\s+DEP|UPI\/CR|UPI\/REF|CR|CREDIT|SALARY|PAYROLL|DEPOSIT|NEFT\s*CR|IMPS\s*CR|REFUND|CASHBACK|INTEREST|DIVIDEND|PFMS)\b/i;
const DEBIT_KEYWORD_RE = /\b(WDL\s+TFR|UPI\/DR|DR|DEBIT|WITHDRAWAL)\b/i;

function median(values) {
  if (!values || values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

function parseAmountToken(rawText) {
  const cleaned = String(rawText ?? '')
    .trim()
    .replace(/^[|¦]+|[|¦]+$/g, '')
    .replace(/(?:CR|DR)$/i, '')
    .trim();

  if (!cleaned) return null;
  if (/[a-zA-Z]/.test(cleaned.replace(/^(?:INR|Rs\.?)\s*/i, ''))) return null;
  if (cleaned.includes('/')) return null;

  const hasCurrency = /^(?:[+-]\s*)?(?:₹|INR|Rs\.?)/i.test(cleaned);
  const standardMatch = cleaned.match(/^([+-]\s*)?(?:₹|INR|Rs\.?)?\s*(\d{1,3}(?:,\d{2,3})*\.\d{1,2}|\d+\.\d{1,2})$/i);
  if (standardMatch) {
    const val = Number.parseFloat(standardMatch[2].replace(/,/g, ''));
    if (Number.isFinite(val) && val > 0) {
      return {
        amountPaise: Math.round(val * 100),
        sign: standardMatch[1]?.includes('+') ? '+' : standardMatch[1]?.includes('-') ? '-' : '',
      };
    }
  }

  // Handle OCR turning decimal point into comma (e.g. "100,00" or "1,250,00")
  const ocrCommaDecimal = cleaned.match(/^([+-]\s*)?(?:₹|INR|Rs\.?)?\s*(\d[\d,]*),(\d{2})$/i);
  if (ocrCommaDecimal && !cleaned.includes('.')) {
    const intPart = ocrCommaDecimal[2].replace(/,/g, '');
    const val = Number.parseFloat(`${intPart}.${ocrCommaDecimal[3]}`);
    if (Number.isFinite(val) && val > 0) {
      return {
        amountPaise: Math.round(val * 100),
        sign: ocrCommaDecimal[1]?.includes('+') ? '+' : ocrCommaDecimal[1]?.includes('-') ? '-' : '',
      };
    }
  }

  if (hasCurrency) {
    const numMatch = cleaned.match(/^([+-]\s*)?(?:₹|INR|Rs\.?)\s*([\d,]+(?:\.\d{1,2})?)$/i);
    if (numMatch) {
      const val = Number.parseFloat(numMatch[2].replace(/,/g, ''));
      if (Number.isFinite(val) && val > 0) {
        return {
          amountPaise: Math.round(val * 100),
          sign: numMatch[1]?.includes('+') ? '+' : numMatch[1]?.includes('-') ? '-' : '',
        };
      }
    }
  }

  return null;
}

function joinNarrationParts(existing, addition) {
  const prev = String(existing ?? '').trim();
  const next = String(addition ?? '').trim();
  if (!prev) return next;
  if (!next) return prev;

  const endsWithSlash = prev.endsWith('/');
  const bothUpiSegments = prev.includes('/') && next.includes('/') && !/^(?:AT|UPI|DEP|WDL|TFR)\b/i.test(next);
  if (endsWithSlash || bothUpiSegments) {
    return `${prev}${next}`;
  }
  return `${prev} ${next}`;
}

function groupPageTokensIntoLines(tokens) {
  const valid = [];
  for (const t of tokens || []) {
    const text = String(t?.text ?? '').trim();
    if (!text || /^[|¦_]+$/.test(text)) continue;
    const x = Number(t.x) || 0;
    const y = Number(t.y) || 0;
    const width = Number(t.width) || 0;
    const height = Number(t.height) || 12;
    valid.push({ text, x, y, width, height, cy: y + height / 2 });
  }

  if (valid.length === 0) return [];
  const medH = median(valid.map((t) => t.height)) || 12;
  const threshold = Math.max(4, medH * 0.6);

  const lines = [];
  for (const token of valid.sort((a, b) => a.cy - b.cy || a.x - b.x)) {
    let target = null;
    let bestDist = Infinity;
    for (const line of lines) {
      const dist = Math.abs(token.cy - line.cy);
      if (dist <= threshold && dist < bestDist) {
        bestDist = dist;
        target = line;
      }
    }
    if (!target) {
      target = { cy: token.cy, tokens: [] };
      lines.push(target);
    }
    target.tokens.push(token);
  }

  return lines
    .sort((a, b) => a.cy - b.cy)
    .map((line) => {
      const sortedTokens = line.tokens.sort((a, b) => a.x - b.x);
      return {
        cy: line.cy,
        tokens: sortedTokens,
        text: sortedTokens.map((t) => t.text).join(' ').replace(/\s+/g, ' ').trim(),
      };
    })
    .filter((l) => l.text.length > 0);
}

function detectHeaderColumns(line, pageWidth) {
  const lower = line.text.toLowerCase();
  const hasDebit = /\b(debit|withdrawal)\b/.test(lower);
  const hasCredit = /\b(credit|deposit)\b/.test(lower);
  if (!hasDebit || !hasCredit) return null;

  let debitX = null;
  let creditX = null;
  let balanceX = null;
  let detailsMaxX = null;

  for (const t of line.tokens) {
    const tl = t.text.toLowerCase();
    const xNorm = (t.x + t.width / 2) / pageWidth;
    if (/\b(debit|withdrawal)\b/.test(tl) && debitX === null) debitX = xNorm;
    else if (/\b(credit|deposit)\b/.test(tl) && creditX === null) creditX = xNorm;
    else if (/\bbalance\b/.test(tl) && balanceX === null) balanceX = xNorm;
    else if (/\b(details|particulars|narration|description)\b/.test(tl) && detailsMaxX === null) {
      detailsMaxX = xNorm + 0.15;
    }
  }

  if (debitX !== null && creditX !== null) {
    return { debitX, creditX, balanceX, detailsMaxX };
  }
  return null;
}

export function extractCandidateRowsFromPages(pages) {
  if (!Array.isArray(pages) || pages.length === 0) return [];

  let headerCols = null;
  const rawRows = [];

  for (const page of pages) {
    const pageWidth = Number(page?.width) > 0 ? Number(page.width) : 1000;
    const lines = groupPageTokensIntoLines(page?.tokens);
    let current = null;

    const flushCurrent = () => {
      if (current) {
        rawRows.push(current);
        current = null;
      }
    };

    for (const line of lines) {
      if (FOOTER_RE.test(line.text) || DISCLAIMER_RE.test(line.text)) {
        continue;
      }
      if (SUMMARY_LINE_RE.test(line.text)) {
        flushCurrent();
        break;
      }

      const detectedCols = detectHeaderColumns(line, pageWidth);
      if (detectedCols) {
        headerCols = detectedCols;
        flushCurrent();
        continue;
      }

      // Skip repeated table header text even if one keyword was missed
      if (/\bvalue\s*date\b/i.test(line.text) && /\bpost\s*date\b/i.test(line.text)) {
        flushCurrent();
        continue;
      }

      const lineDate = parseStatementDate(line.text);
      if (lineDate) {
        flushCurrent();

        // Consume first date (and optional second Post Date) from tokens
        let idx = 0;
        if (idx < line.tokens.length && parseStatementDate(line.tokens[idx].text)) {
          idx += 1;
        } else {
          // Date might have spanned multiple tokens (e.g. "01 Sep 2026")
          let consumed = '';
          while (idx < line.tokens.length) {
            consumed = consumed ? `${consumed} ${line.tokens[idx].text}` : line.tokens[idx].text;
            idx += 1;
            if (parseStatementDate(consumed)) break;
          }
        }

        // Strip second leading date (Post Date) if present (may span 1-3 tokens under OCR)
        for (const span of [3, 2, 1]) {
          if (idx + span <= line.tokens.length) {
            const candidateDate = line.tokens.slice(idx, idx + span).map((t) => t.text).join(' ');
            if (parseStatementDate(candidateDate)) {
              idx += span;
              break;
            }
          }
        }

        const remainingTokens = line.tokens.slice(idx);
        const amountTokens = [];
        const narrationTokens = [];

        for (const t of remainingTokens) {
          const xNorm = (t.x + t.width / 2) / pageWidth;
          const parsedAmt = xNorm >= 0.45 ? parseAmountToken(t.text) : null;
          if (parsedAmt) {
            amountTokens.push({ ...parsedAmt, xNorm });
          } else if (xNorm >= 0.40 && /^[-–—]+$/.test(t.text)) {
            continue;
          } else {
            narrationTokens.push(t.text);
          }
        }

        // Non-tabular fallback: if no right-side amounts found, check all remaining tokens
        if (amountTokens.length === 0) {
          const fallbackNarration = [];
          for (const t of remainingTokens) {
            const parsedAmt = parseAmountToken(t.text);
            if (parsedAmt) {
              amountTokens.push({ ...parsedAmt, xNorm: (t.x + t.width / 2) / pageWidth });
            } else {
              fallbackNarration.push(t.text);
            }
          }
          if (amountTokens.length > 0) {
            narrationTokens.length = 0;
            narrationTokens.push(...fallbackNarration);
          }
        }

        current = {
          date: lineDate.iso,
          narrationParts: narrationTokens.length > 0 ? [narrationTokens.join(' ')] : [],
          amountTokens,
        };
      } else if (current) {
        // Check if continuation line is purely right-side amount tokens (vertical OCR offset)
        const rightAmounts = [];
        const leftTexts = [];
        for (const t of line.tokens) {
          const xNorm = (t.x + t.width / 2) / pageWidth;
          const parsedAmt = xNorm >= 0.50 ? parseAmountToken(t.text) : null;
          if (parsedAmt) {
            rightAmounts.push({ ...parsedAmt, xNorm });
          } else if (!(xNorm >= 0.40 && /^[-–—]+$/.test(t.text))) {
            leftTexts.push(t.text);
          }
        }

        if (current.amountTokens.length === 0 && rightAmounts.length > 0 && leftTexts.length === 0) {
          current.amountTokens.push(...rightAmounts);
        } else if (leftTexts.length > 0) {
          current.narrationParts.push(leftTexts.join(' '));
        }
      }
    }

    flushCurrent();
  }

  // Infer Balance column X from rows that have >= 2 right-side amounts
  const balanceXs = rawRows
    .filter((r) => r.amountTokens.length >= 2)
    .map((r) => r.amountTokens[r.amountTokens.length - 1].xNorm);
  const balanceX = headerCols?.balanceX ?? median(balanceXs);

  // Build candidate entries with amountPaise, balancePaise, amountXNorm, and masked narration
  const candidates = [];
  for (const row of rawRows) {
    if (row.amountTokens.length === 0) continue;

    let chosenAmt = null;
    let balancePaise = null;
    if (row.amountTokens.length >= 2) {
      chosenAmt = row.amountTokens[row.amountTokens.length - 2];
      balancePaise = row.amountTokens[row.amountTokens.length - 1].amountPaise;
    } else {
      const single = row.amountTokens[0];
      const isInBalanceCol =
        balanceX !== null && (Math.abs(single.xNorm - balanceX) <= 0.07 || single.xNorm >= balanceX - 0.06);
      if (isInBalanceCol) {
        balancePaise = single.amountPaise;
      } else {
        chosenAmt = single;
      }
    }

    let assembled = '';
    for (const part of row.narrationParts) {
      assembled = joinNarrationParts(assembled, part);
    }

    const cleanedNarration = assembled.replace(/\s+/g, ' ').trim();
    const { maskedText } = maskPii(cleanedNarration);
    const narration = maskedText.trim() || 'Bank Transaction';

    candidates.push({
      date: row.date,
      narration,
      amountPaise: chosenAmt ? chosenAmt.amountPaise : null,
      amountSign: chosenAmt ? chosenAmt.sign : '',
      amountXNorm: chosenAmt ? chosenAmt.xNorm : null,
      balancePaise,
      provenType: null,
    });
  }

  // Pass A: Running balance proof (and recover missing amountPaise from balance delta)
  const provenDebitXs = [];
  const provenCreditXs = [];

  for (let i = 1; i < candidates.length; i += 1) {
    const prev = candidates[i - 1];
    const curr = candidates[i];
    if (prev.balancePaise === null || curr.balancePaise === null) continue;

    if (curr.amountPaise === null) {
      const diff = curr.balancePaise - prev.balancePaise;
      if (diff !== 0) {
        curr.amountPaise = Math.abs(diff);
        curr.provenType = diff > 0 ? 'credit' : 'debit';
      }
      continue;
    }

    if (Math.abs((prev.balancePaise + curr.amountPaise) - curr.balancePaise) <= 2) {
      curr.provenType = 'credit';
      if (curr.amountXNorm !== null) provenCreditXs.push(curr.amountXNorm);
    } else if (Math.abs((prev.balancePaise - curr.amountPaise) - curr.balancePaise) <= 2) {
      curr.provenType = 'debit';
      if (curr.amountXNorm !== null) provenDebitXs.push(curr.amountXNorm);
    }
  }

  // Pass B: Column X inference when header columns weren't detected
  let debitX = headerCols?.debitX ?? null;
  let creditX = headerCols?.creditX ?? null;

  if (debitX === null || creditX === null) {
    const infDebit = median(provenDebitXs);
    const infCredit = median(provenCreditXs);
    if (infDebit !== null && infCredit !== null && Math.abs(infDebit - infCredit) >= 0.05) {
      debitX = infDebit;
      creditX = infCredit;
    }
  }

  // Pass C: Final classification for every row (dropping any row where only Balance was seen and delta couldn't be proven)
  return candidates
    .filter((c) => Number.isFinite(c.amountPaise) && c.amountPaise > 0)
    .map((c) => {
      let type = c.provenType;

      if (!type && debitX !== null && creditX !== null && c.amountXNorm !== null) {
        const distDebit = Math.abs(c.amountXNorm - debitX);
        const distCredit = Math.abs(c.amountXNorm - creditX);
        if (Math.abs(distDebit - distCredit) >= 0.02) {
          type = distCredit < distDebit ? 'credit' : 'debit';
        }
      }

      if (!type) {
        if (c.amountSign === '+' || (CREDIT_KEYWORD_RE.test(c.narration) && !DEBIT_KEYWORD_RE.test(c.narration))) {
          type = 'credit';
        } else if (DEBIT_KEYWORD_RE.test(c.narration)) {
          type = 'debit';
        } else {
          type = 'debit';
        }
      }

      return {
        date: c.date,
        narration: c.narration,
        amountPaise: c.amountPaise,
        type,
        balancePaise: Number.isFinite(c.balancePaise) ? c.balancePaise : null,
      };
    });
}

/**
 * Extracts explicit closing/available bank balance from statement summary lines,
 * or falls back to the running balance on the chronologically latest transaction row.
 * Never invents a balance when absent.
 */
export function extractClosingBalanceFromStatement({ maskedText, rows } = {}) {
  const lines = String(maskedText ?? '').split(/\r?\n/);
  const CLOSING_RE = /\b(closing\s*bal(?:ance)?|available\s*bal(?:ance)?|ending\s*bal(?:ance)?|ledger\s*bal(?:ance)?)\b/i;

  for (let i = lines.length - 1; i >= 0; i -= 1) {
    const line = lines[i].trim();
    if (!line || !CLOSING_RE.test(line)) continue;
    const amtMatches = Array.from(
      line.matchAll(
        /(?:₹|INR|Rs\.?)\s*(\d[\d,]*(?:\.\d{1,2})?)|(\d{1,3}(?:,\d{2,3})*\.\d{1,2}|\d+\.\d{1,2}|\d{1,3}(?:,\d{2,3})+)/gi,
      ),
    );
    if (amtMatches.length > 0) {
      const lastMatch = amtMatches[amtMatches.length - 1];
      const lastToken = lastMatch[1] || lastMatch[2];
      const val = Number.parseFloat(String(lastToken).replace(/,/g, ''));
      if (Number.isFinite(val) && val >= 0) {
        return {
          closingBalancePaise: Math.round(val * 100),
          source: 'summary_line',
        };
      }
    }
  }

  let bestRow = null;
  for (const r of Array.isArray(rows) ? rows : []) {
    if (!Number.isFinite(r?.balancePaise) || r.balancePaise < 0) continue;
    if (!bestRow || String(r.date || '') >= String(bestRow.date || '')) {
      bestRow = r;
    }
  }

  if (bestRow) {
    return {
      closingBalancePaise: Math.round(bestRow.balancePaise),
      source: 'latest_row_balance',
    };
  }

  return { closingBalancePaise: null, source: null };
}

export function extractCandidateRows(maskedText) {
  const lines = String(maskedText ?? '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const grouped = [];
  let current = null;

  for (const line of lines) {
    if (FOOTER_RE.test(line) || DISCLAIMER_RE.test(line)) continue;
    if (SUMMARY_LINE_RE.test(line)) {
      if (current) {
        grouped.push(current);
        current = null;
      }
      break;
    }

    const dateMatch = parseStatementDate(line);
    if (dateMatch) {
      if (current) grouped.push(current);

      let body = dateMatch.rest.trim();
      const secondDate = parseStatementDate(body);
      if (secondDate) {
        body = secondDate.rest.trim();
      }
      current = { iso: dateMatch.iso, bodyParts: body ? [body] : [] };
    } else if (current) {
      current.bodyParts.push(line);
    }
  }
  if (current) grouped.push(current);

  const rows = [];
  for (const item of grouped) {
    let body = '';
    for (const part of item.bodyParts) {
      body = joinNarrationParts(body, part);
    }
    body = body.trim();
    if (!body) continue;

    const amountMatches = Array.from(
      body.matchAll(/([+-]\s*)?(?:₹|INR|Rs\.?)?\s*(\d{1,3}(?:,\d{2,3})*(?:\.\d{1,2})|\d+\.\d{1,2}|(?:₹|INR|Rs\.?)\s*\d[\d,]*(?:\.\d{1,2})?|\d{1,3}(?:,\d{2,3})+)/gi),
    );
    if (amountMatches.length === 0) continue;

    const chosen = amountMatches.length >= 2 ? amountMatches[amountMatches.length - 2] : amountMatches[0];
    const numericStr = chosen[0].replace(/[^0-9.]/g, '');
    const amountRupees = Number.parseFloat(numericStr);
    if (!Number.isFinite(amountRupees) || amountRupees <= 0) continue;

    const amountPaise = Math.round(amountRupees * 100);
    if (amountPaise <= 0) continue;

    const isCredit =
      (CREDIT_KEYWORD_RE.test(body) && !DEBIT_KEYWORD_RE.test(body)) ||
      Boolean(chosen[1] && chosen[1].includes('+'));

    const type = isCredit ? 'credit' : 'debit';

    const firstAmtIdx = amountMatches[0].index ?? body.length;
    const rawNarration = body
      .slice(0, firstAmtIdx)
      .replace(/\b(DR|CR|DEBIT|CREDIT)\b\.?$/i, '')
      .replace(/\s+/g, ' ')
      .trim();

    const { maskedText: maskedNarration } = maskPii(rawNarration || body.replace(/\s+/g, ' ').slice(0, 120));

    rows.push({
      date: item.iso,
      narration: maskedNarration.trim() || 'Bank Transaction',
      amountPaise,
      type,
    });
  }

  return rows;
}
