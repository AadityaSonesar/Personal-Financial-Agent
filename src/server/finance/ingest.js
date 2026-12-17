import { createHash } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { merchantRules, statements, transactions } from '../../db/schema.js';
import { assertAuthenticatedUserId } from '../../lib/auth.js';
import { maskPii } from '../../lib/piiMasking.js';
import { classifyWithTransactionAgent } from '../../mastra/agents/transactionAgent.js';
import { getDefaultFinanceRepository } from './repository.js';
import { classifyByRules, normalizeMerchantKey } from './rules.js';

function buildTxHash(userId, date, type, amountPaise, narration) {
  const norm = narration.toLowerCase().replace(/\s+/g, ' ').trim();
  const digest = createHash('sha256')
    .update(`${userId}|${date}|${type}|${amountPaise}|${norm}`)
    .digest('hex')
    .slice(0, 32);
  return `pdf-${digest}`;
}

export async function ingestMaskedTransactions({
  userId,
  fileName = 'statement.pdf',
  source = 'pdf',
  rows,
  closingBalancePaise = null,
  onProgress,
}) {
  const safeUserId = assertAuthenticatedUserId(userId);
  if (!Array.isArray(rows) || rows.length === 0) {
    return {
      importedCount: 0,
      duplicateCount: 0,
      totalProcessed: 0,
      ruleMatchedCount: 0,
      llmClassifiedCount: 0,
      serverRedactions: 0,
      periodStart: null,
      periodEnd: null,
    };
  }

  await onProgress?.({
    stage: 'sanitize',
    percent: 12,
    message: `Verifying PII masking & loading rules for ${rows.length} transactions...`,
  });

  let serverRedactions = 0;
  const sanitized = rows.map((r, index) => {
    const masked = maskPii(r.narration);
    serverRedactions += masked.totalRedactions;
    return {
      index,
      date: r.date,
      narration: masked.maskedText.trim(),
      amountPaise: Math.round(Number(r.amountPaise)),
      type: r.type === 'credit' ? 'credit' : 'debit',
    };
  });

  const [customRules, existingTx] = await Promise.all([
    db
      .select({
        pattern: merchantRules.pattern,
        merchant: merchantRules.merchant,
        category: merchantRules.category,
      })
      .from(merchantRules)
      .where(eq(merchantRules.userId, safeUserId)),
    db
      .select({
        date: transactions.date,
        merchant: transactions.merchant,
      })
      .from(transactions)
      .where(eq(transactions.userId, safeUserId)),
  ]);

  const classified = new Array(sanitized.length);
  const unmatched = [];
  let ruleMatchedCount = 0;

  for (const row of sanitized) {
    const ruleHit = classifyByRules(row, customRules);
    if (ruleHit.matched) {
      ruleMatchedCount += 1;
      classified[row.index] = ruleHit;
    } else {
      unmatched.push(row);
    }
  }

  await onProgress?.({
    stage: 'rules',
    percent: 25,
    message: `Matched ${ruleMatchedCount} by rules · ${unmatched.length} queued for TransactionAgent...`,
  });

  const llmResults = await classifyWithTransactionAgent(unmatched, {
    onProgress: async ({ batchIndex, totalBatches, totalCount }) => {
      const ratio = totalBatches > 0 ? batchIndex / totalBatches : 1;
      const pct = Math.min(72, Math.round(28 + ratio * 44));
      await onProgress?.({
        stage: 'classify',
        percent: pct,
        message: `TransactionAgent classifying batch ${batchIndex} of ${totalBatches} (${totalCount} items)...`,
      });
    },
  });

  let llmClassifiedCount = 0;
  const newRules = [];
  const seenNewPatterns = new Set(customRules.map((r) => r.pattern.toLowerCase()));

  for (const row of unmatched) {
    const hit = llmResults.get(row.index);
    classified[row.index] = hit;
    if (hit?.usedLlm) {
      llmClassifiedCount += 1;
      const pattern = normalizeMerchantKey(row.narration);
      if (pattern.length >= 3 && !seenNewPatterns.has(pattern)) {
        seenNewPatterns.add(pattern);
        newRules.push({
          userId: safeUserId,
          pattern,
          merchant: hit.merchant,
          category: hit.category,
          source: 'llm',
        });
      }
    }
  }

  await onProgress?.({
    stage: 'saving',
    percent: 78,
    message: 'Saving learned merchant rules & checking duplicates...',
  });

  if (newRules.length > 0) {
    await db
      .insert(merchantRules)
      .values(newRules)
      .onConflictDoNothing({ target: [merchantRules.userId, merchantRules.pattern] });
  }

  // Track merchant appearances across months (existing + incoming) for recurring detection
  const merchantMonths = new Map();
  const addMonthHit = (merchantName, isoDate) => {
    const key = String(merchantName ?? '').toLowerCase().trim();
    const month = String(isoDate ?? '').slice(0, 7);
    if (!key || !month) return;
    let set = merchantMonths.get(key);
    if (!set) {
      set = new Set();
      merchantMonths.set(key, set);
    }
    set.add(month);
  };

  for (const ex of existingTx) {
    addMonthHit(ex.merchant, ex.date);
  }
  for (const row of sanitized) {
    addMonthHit(classified[row.index]?.merchant, row.date);
  }

  const preparedRows = sanitized.map((row) => {
    const info = classified[row.index];
    const mKey = String(info?.merchant ?? '').toLowerCase().trim();
    const multiMonth = (merchantMonths.get(mKey)?.size ?? 0) >= 2;
    return {
      userId: safeUserId,
      date: row.date,
      description: info?.description || row.narration.slice(0, 80),
      merchant: info?.merchant || 'Merchant',
      category: info?.category || (row.type === 'credit' ? 'Income' : 'Other'),
      type: row.type,
      amountPaise: row.amountPaise,
      isRecurring: Boolean(info?.isRecurring || multiMonth),
      source,
      status: 'completed',
      hash: buildTxHash(safeUserId, row.date, row.type, row.amountPaise, row.narration),
    };
  });

  const CHUNK_SIZE = 250;
  let importedCount = 0;
  const totalChunks = Math.max(1, Math.ceil(preparedRows.length / CHUNK_SIZE));

  for (let i = 0, chunkIdx = 1; i < preparedRows.length; i += CHUNK_SIZE, chunkIdx += 1) {
    const chunk = preparedRows.slice(i, i + CHUNK_SIZE);
    const inserted = await db
      .insert(transactions)
      .values(chunk)
      .onConflictDoNothing({ target: [transactions.userId, transactions.hash] })
      .returning({ id: transactions.id });
    importedCount += inserted.length;

    const dbPercent = Math.min(96, Math.round(82 + (chunkIdx / totalChunks) * 14));
    await onProgress?.({
      stage: 'database',
      percent: dbPercent,
      message: `Storing transactions in Neon PostgreSQL (${Math.min(i + chunk.length, preparedRows.length)}/${preparedRows.length})...`,
    });
  }

  const duplicateCount = preparedRows.length - importedCount;
  const sortedDates = preparedRows.map((r) => r.date).sort();
  const periodStart = sortedDates[0] ?? null;
  const periodEnd = sortedDates[sortedDates.length - 1] ?? null;

  if (importedCount > 0) {
    await db.insert(statements).values({
      userId: safeUserId,
      fileName: String(fileName).slice(0, 200),
      source,
      periodStart,
      periodEnd,
      rowCount: importedCount,
    });
  }

  let closingBalanceUpdated = false;
  let savedClosingBalancePaise = null;
  if (Number.isFinite(closingBalancePaise) && closingBalancePaise >= 0) {
    const roundedBalance = Math.round(closingBalancePaise);
    await getDefaultFinanceRepository().upsertFinancialProfile(safeUserId, {
      availableCashPaise: roundedBalance,
      ledgerBalancePaise: roundedBalance,
    });
    closingBalanceUpdated = true;
    savedClosingBalancePaise = roundedBalance;
  }

  await onProgress?.({
    stage: 'finalizing',
    percent: 100,
    message: 'Stored in Neon DB. Refreshing workspace...',
  });

  return {
    importedCount,
    duplicateCount,
    totalProcessed: preparedRows.length,
    ruleMatchedCount,
    llmClassifiedCount,
    serverRedactions,
    periodStart,
    periodEnd,
    closingBalanceUpdated,
    closingBalancePaise: savedClosingBalancePaise,
  };
}
