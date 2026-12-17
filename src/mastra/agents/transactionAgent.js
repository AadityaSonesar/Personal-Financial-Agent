import { Agent } from '@mastra/core/agent';
import { z } from 'zod';
import { CATEGORIES, cleanDescription } from '../../server/finance/rules.js';
import { FAST_MODEL } from '../models.js';

export const transactionAgent = new Agent({
  id: 'transaction-agent',
  name: 'TransactionAgent',
  model: FAST_MODEL,
  instructions: `You normalize masked Indian bank statement narrations into clean personal finance records.
Rules:
- Preserve the exact string "id" provided for each input item.
- Never invent or reconstruct masked PII ([MASKED_ACCT], [MASKED_UPI], [MASKED_IFSC], etc.).
- Infer a short, human-readable merchant name (under 60 chars) and concise description (under 100 chars).
- Pick exactly one category from: ${CATEGORIES.join(', ')}.
- Set isRecurring=true only for obvious repeating bills, rent, salary, or subscriptions.`,
});

export const transactionBatchSchema = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      merchant: z.string(),
      description: z.string(),
      category: z.enum(CATEGORIES),
      isRecurring: z.boolean(),
    }),
  ),
});

function fallbackClassification(row) {
  const description = cleanDescription(row.narration, 'Bank Transaction');
  const merchant = description.split(' ').slice(0, 3).join(' ') || 'Merchant';
  return {
    index: row.index,
    merchant,
    description,
    category: row.type === 'credit' ? 'Income' : 'Other',
    isRecurring: false,
    usedLlm: false,
  };
}

export function normalizeClassifiedItem(item, rowFallback) {
  const idx = Number.parseInt(String(item?.id ?? ''), 10);
  if (!Number.isInteger(idx)) return null;

  const merchant = String(item?.merchant ?? '').trim().slice(0, 60) || rowFallback?.merchant || 'Merchant';
  const description =
    String(item?.description ?? '').trim().slice(0, 100) ||
    rowFallback?.description ||
    'Bank Transaction';
  const category = CATEGORIES.includes(item?.category)
    ? item.category
    : rowFallback?.type === 'credit'
      ? 'Income'
      : 'Other';

  return {
    index: idx,
    merchant,
    description,
    category,
    isRecurring: Boolean(item?.isRecurring),
    usedLlm: true,
  };
}

async function classifyBatchWithRetry(batch, results, isSplitRetry = false) {
  const byIndex = new Map(batch.map((r) => [r.index, r]));
  const payload = batch.map((r) => ({
    id: String(r.index),
    date: r.date,
    type: r.type,
    amountInr: Math.round(r.amountPaise / 100),
    narration: r.narration,
  }));

  try {
    const response = await transactionAgent.generate(
      `Classify each masked bank transaction below (keeping the exact string "id" for each item) and return JSON matching the schema:\n${JSON.stringify(payload)}`,
      { structuredOutput: { schema: transactionBatchSchema } },
    );

    const items = response?.object?.items ?? [];
    for (const item of items) {
      const normalized = normalizeClassifiedItem(item, byIndex.get(Number.parseInt(String(item?.id ?? ''), 10)));
      if (normalized && byIndex.has(normalized.index)) {
        results.set(normalized.index, normalized);
      }
    }
  } catch (err) {
    if (!isSplitRetry && batch.length > 5) {
      const mid = Math.ceil(batch.length / 2);
      await classifyBatchWithRetry(batch.slice(0, mid), results, true);
      await classifyBatchWithRetry(batch.slice(mid), results, true);
      return;
    }
    console.warn('[TransactionAgent] Falling back for batch:', err?.message || err);
  }
}

export async function classifyWithTransactionAgent(unmatchedRows, { onProgress } = {}) {
  if (!Array.isArray(unmatchedRows) || unmatchedRows.length === 0) {
    return new Map();
  }

  const results = new Map();
  const hasKey = Boolean(process.env.GROQ_API_KEY && process.env.GROQ_API_KEY.trim().length > 0);

  if (!hasKey) {
    for (const row of unmatchedRows) {
      results.set(row.index, fallbackClassification(row));
    }
    await onProgress?.({
      batchIndex: 1,
      totalBatches: 1,
      processedCount: unmatchedRows.length,
      totalCount: unmatchedRows.length,
    });
    return results;
  }

  const BATCH_SIZE = 15;
  const totalBatches = Math.ceil(unmatchedRows.length / BATCH_SIZE);

  for (let start = 0, batchIndex = 1; start < unmatchedRows.length; start += BATCH_SIZE, batchIndex += 1) {
    const batch = unmatchedRows.slice(start, start + BATCH_SIZE);
    await onProgress?.({
      batchIndex,
      totalBatches,
      processedCount: start,
      totalCount: unmatchedRows.length,
    });

    await classifyBatchWithRetry(batch, results, false);

    for (const row of batch) {
      if (!results.has(row.index)) {
        results.set(row.index, fallbackClassification(row));
      }
    }

    await onProgress?.({
      batchIndex,
      totalBatches,
      processedCount: Math.min(unmatchedRows.length, start + batch.length),
      totalCount: unmatchedRows.length,
    });
  }

  return results;
}
