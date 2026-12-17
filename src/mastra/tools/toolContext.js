import { assertUserId, getDefaultFinanceRepository } from '../../server/finance/repository.js';

/**
 * Extracts authenticated userId strictly from backend-populated Mastra RequestContext.
 * Never reads userId from LLM-generated tool arguments.
 */
export function requireToolUserId(context) {
  const userId = context?.requestContext?.get?.('userId');
  return assertUserId(userId);
}

export function getToolRepo(context) {
  const injected = context?.requestContext?.get?.('financeRepo');
  return injected || getDefaultFinanceRepository();
}
