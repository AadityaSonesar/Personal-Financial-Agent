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
- Never invent or reconstruct masked PII ([MASKED_ACCT], [MASKED_UPI], [MASKED_IFSC], etc.).
- Infer a short, human-readable merchant name and concise description.
- Pick exactly one category from: ${CATEGORIES.join(', ')}.
- Set isRecurring=true only for obvious repeating bills, rent, salary, or subscriptions.`,
});

const batchSchema = z.object({
  items: z.array(
    z.object({
      index: z.number().int(),
      merchant: z.string().min(1).max(60),
      description: z.string().min(1).max(100),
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

  const BATCH_SIZE = 25;
  const totalBatches = Math.ceil(unmatchedRows.length / BATCH_SIZE);

  for (let start = 0, batchIndex = 1; start < unmatchedRows.length; start += BATCH_SIZE, batchIndex += 1) {
    const batch = unmatchedRows.slice(start, start + BATCH_SIZE);
    await onProgress?.({
      batchIndex,
      totalBatches,
      processedCount: start,
      totalCount: unmatchedRows.length,
    });

    const payload = batch.map((r) => ({
      index: r.index,
      date: r.date,
      type: r.type,
      amountInr: Math.round(r.amountPaise / 100),
      narration: r.narration,
    }));

    try {
      const response = await transactionAgent.generate(
        `Classify each masked bank transaction below and return JSON matching the schema:\n${JSON.stringify(payload)}`,
        { structuredOutput: { schema: batchSchema } },
      );

      const items = response?.object?.items ?? [];
      for (const item of items) {
        results.set(item.index, {
          index: item.index,
          merchant: item.merchant.trim(),
          description: item.description.trim(),
          category: item.category,
          isRecurring: item.isRecurring,
          usedLlm: true,
        });
      }
    } catch (err) {
      console.warn('[TransactionAgent] Falling back for batch:', err?.message || err);
    }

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
