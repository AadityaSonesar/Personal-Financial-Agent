import test from 'node:test';
import assert from 'node:assert/strict';
import { createSign, generateKeyPairSync } from 'node:crypto';
import { RequestContext } from '@mastra/core/request-context';
import {
  assertAuthenticatedUserId,
  AUTH_BYPASSED,
  createSessionToken,
  getAuthenticatedUser,
  getStartRoute,
  requireAuthenticatedUser,
  SESSION_COOKIE_NAME,
  UnauthorizedError,
  verifySessionToken,
} from '../src/lib/auth.js';
import { FirebaseAuthError, verifyFirebaseIdToken } from '../src/lib/firebaseServer.js';
import { financeTools } from '../src/mastra/agents/financeAgent.js';
import { createInMemoryFinanceRepository } from '../src/server/finance/repository.js';

function createSignedFirebaseJwt({
  privateKey,
  kid = 'test-kid-1',
  alg = 'RS256',
  projectId = 'ledgermind-test',
  sub = 'firebase-uid-alice',
  email = 'alice@example.com',
  name = 'Alice',
  expOffsetSec = 3600,
  iatOffsetSec = -10,
  aud,
  iss,
}) {
  const now = Math.floor(Date.now() / 1000);
  const header = { alg, typ: 'JWT', kid };
  const payload = {
    aud: aud ?? projectId,
    iss: iss ?? `https://securetoken.google.com/${projectId}`,
    sub,
    email,
    email_verified: true,
    name,
    auth_time: now - 30,
    iat: now + iatOffsetSec,
    exp: now + expOffsetSec,
  };

  const headerB64 = Buffer.from(JSON.stringify(header), 'utf8').toString('base64url');
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signingInput = `${headerB64}.${payloadB64}`;

  const signer = createSign('RSA-SHA256');
  signer.update(signingInput);
  signer.end();
  const sigB64 = signer.sign(privateKey).toString('base64url');

  return `${signingInput}.${sigB64}`;
}

test('AUTH_BYPASSED is disabled and unauthenticated requests are rejected with 401', async () => {
  assert.equal(AUTH_BYPASSED, false);
  assert.equal(getStartRoute(), '/login');

  const unauthReq = new Request('http://localhost/api/transactions');
  const session = await getAuthenticatedUser(unauthReq);
  assert.equal(session, null);

  await assert.rejects(
    () => requireAuthenticatedUser(unauthReq),
    (err) => err instanceof UnauthorizedError && err.status === 401,
  );

  assert.throws(
    () => assertAuthenticatedUserId(''),
    (err) => err instanceof UnauthorizedError && err.status === 401,
  );
});

test('createSessionToken preserves user metadata and authenticates request cookies', async () => {
  const token = createSessionToken('firebase-uid-123', {
    email: 'aadi@example.com',
    name: 'Aadi',
  });
  const verified = verifySessionToken(token);
  assert.equal(verified?.userId, 'firebase-uid-123');
  assert.equal(verified?.email, 'aadi@example.com');
  assert.equal(verified?.name, 'Aadi');

  const req = new Request('http://localhost/api/dashboard', {
    headers: {
      cookie: `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    },
  });
  const session = await requireAuthenticatedUser(req);
  assert.equal(session.userId, 'firebase-uid-123');
  assert.equal(session.email, 'aadi@example.com');
  assert.equal(session.name, 'Aadi');
  assert.equal(session.authMode, 'firebase_session');
});

test('verifyFirebaseIdToken validates RS256 signature, claims, expiry, aud, and iss', async () => {
  const { publicKey, privateKey } = generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });

  const getCerts = async () => ({ 'test-kid-1': publicKey });
  const projectId = 'ledgermind-test';

  const validJwt = createSignedFirebaseJwt({ privateKey, projectId });
  const decoded = await verifyFirebaseIdToken(validJwt, { projectId, getCerts });
  assert.equal(decoded.uid, 'firebase-uid-alice');
  assert.equal(decoded.email, 'alice@example.com');
  assert.equal(decoded.name, 'Alice');

  const [h, p, s] = validJwt.split('.');
  const tamperedPayload = Buffer.from(
    JSON.stringify({
      ...JSON.parse(Buffer.from(p, 'base64url').toString('utf8')),
      sub: 'firebase-uid-bob',
    }),
    'utf8',
  ).toString('base64url');
  await assert.rejects(
    () => verifyFirebaseIdToken(`${h}.${tamperedPayload}.${s}`, { projectId, getCerts }),
    (err) => err instanceof FirebaseAuthError && err.code === 'FIREBASE_INVALID_SIGNATURE',
  );

  const expiredJwt = createSignedFirebaseJwt({ privateKey, projectId, expOffsetSec: -60 });
  await assert.rejects(
    () => verifyFirebaseIdToken(expiredJwt, { projectId, getCerts }),
    (err) => err instanceof FirebaseAuthError && err.code === 'FIREBASE_TOKEN_EXPIRED',
  );

  const wrongAudJwt = createSignedFirebaseJwt({ privateKey, projectId, aud: 'other-firebase-app' });
  await assert.rejects(
    () => verifyFirebaseIdToken(wrongAudJwt, { projectId, getCerts }),
    (err) => err instanceof FirebaseAuthError,
  );

  const wrongIssJwt = createSignedFirebaseJwt({
    privateKey,
    projectId,
    iss: 'https://securetoken.google.com/other-firebase-app',
  });
  await assert.rejects(
    () => verifyFirebaseIdToken(wrongIssJwt, { projectId, getCerts }),
    (err) => err instanceof FirebaseAuthError,
  );
});

test('new Firebase account has completely empty financial state isolated from existing accounts', async () => {
  const repo = createInMemoryFinanceRepository({
    transactions: [
      {
        id: 'existing-tx-1',
        userId: 'existing-firebase-uid',
        date: '2026-03-10',
        description: 'Salary Deposit',
        merchant: 'Acme Corp',
        category: 'Income',
        type: 'credit',
        amountPaise: 12000000,
        isRecurring: true,
      },
      {
        id: 'existing-tx-2',
        userId: 'demo-user',
        date: '2026-03-11',
        description: 'Netflix Subscription',
        merchant: 'Netflix',
        category: 'Subscriptions',
        type: 'debit',
        amountPaise: 64900,
        isRecurring: true,
      },
    ],
    budgets: [
      {
        id: 'existing-b-1',
        userId: 'existing-firebase-uid',
        month: '2026-03',
        category: 'Food',
        suggestedPaise: 1500000,
        overridePaise: null,
      },
    ],
    financialProfiles: [
      {
        userId: 'existing-firebase-uid',
        availableCashPaise: 25000000,
        protectedReservePaise: 5000000,
      },
    ],
    savingsGoals: [
      {
        id: 'existing-g-1',
        userId: 'existing-firebase-uid',
        name: 'Emergency Fund',
        targetPaise: 10000000,
        savedPaise: 4000000,
        status: 'active',
      },
    ],
  });

  const newUserCtx = new RequestContext();
  newUserCtx.set('userId', 'brand-new-firebase-uid');
  newUserCtx.set('financeRepo', repo);

  const [txs, summary, balances, budgets, goals, affordability] = await Promise.all([
    financeTools.searchTransactions.execute({}, { requestContext: newUserCtx }),
    financeTools.getSpendingSummary.execute({}, { requestContext: newUserCtx }),
    financeTools.getAccountBalances.execute({}, { requestContext: newUserCtx }),
    financeTools.getBudgetStatus.execute({ month: '2026-03' }, { requestContext: newUserCtx }),
    financeTools.getSavingsGoals.execute({}, { requestContext: newUserCtx }),
    financeTools.calculateAffordability.execute(
      { itemName: 'Laptop', priceInr: 60000 },
      { requestContext: newUserCtx },
    ),
  ]);

  assert.equal(txs.empty, true);
  assert.equal(txs.pagination.totalCount, 0);
  assert.equal(txs.transactions.length, 0);
  assert.equal(summary.hasData, false);
  assert.equal(balances.balancesConfigured, false);
  assert.equal(budgets.userConfiguredCount, 0);
  assert.equal(goals.goalsConfigured, false);
  assert.equal(affordability.verdict, 'Insufficient information');

  // Adding profile data for the new user never leaks to or modifies the existing user
  await repo.upsertFinancialProfile('brand-new-firebase-uid', {
    availableCashPaise: 8500000,
    protectedReservePaise: 2000000,
  });
  const existingProfile = await repo.getFinancialProfile('existing-firebase-uid');
  assert.equal(existingProfile.availableCashPaise, 25000000);
});
