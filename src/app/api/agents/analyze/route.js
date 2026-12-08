import { NextResponse } from 'next/server';
import { DEFAULT_USER_ID } from '../../../../lib/auth.js';
import { mastra } from '../../../../mastra/index.js';

export async function POST() {
  try {
    const workflow = mastra.getWorkflow('ledgerWorkflow');
    const run = await workflow.createRun();
    const runResult = await run.start({
      inputData: { userId: DEFAULT_USER_ID },
    });

    if (runResult.status !== 'success') {
      const errMsg = runResult.error?.message || 'LedgerWorkflow failed to complete.';
      return NextResponse.json({ ok: false, error: errMsg }, { status: 500 });
    }

    return NextResponse.json({
      ok: true,
      ...runResult.result,
    });
  } catch (err) {
    console.warn('[api/agents/analyze] Analysis failed:', err?.message || err);
    return NextResponse.json(
      { ok: false, error: 'Failed to run AI analysis workflow.' },
      { status: 500 },
    );
  }
}
