import { NextResponse } from 'next/server';
import { z } from 'zod';
import { DEFAULT_USER_ID } from '../../../../lib/auth.js';
import { ingestMaskedTransactions } from '../../../../server/finance/ingest.js';

const importSchema = z.object({
  fileName: z.string().min(1).max(200).default('statement.pdf'),
  rows: z
    .array(
      z.object({
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        narration: z.string().min(1).max(500),
        amountPaise: z.number().int().positive(),
        type: z.enum(['credit', 'debit']),
      }),
    )
    .min(1)
    .max(2000),
});

export async function POST(request) {
  try {
    const body = await request.json();
    const parsed = importSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Invalid masked statement payload.',
          issues: parsed.error.issues.slice(0, 5),
        },
        { status: 400 },
      );
    }

    const result = await ingestMaskedTransactions({
      userId: DEFAULT_USER_ID,
      fileName: parsed.data.fileName,
      source: 'pdf',
      rows: parsed.data.rows,
    });

    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    console.warn('[api/transactions/import] Import failed:', err?.message || err);
    return NextResponse.json(
      { ok: false, error: 'Failed to classify and store statement transactions.' },
      { status: 500 },
    );
  }
}
