import { Mastra } from '@mastra/core';
import { budgetAgent } from './agents/budgetAgent.js';
import { decisionAdvisorAgent } from './agents/decisionAdvisorAgent.js';
import { habitAnalystAgent } from './agents/habitAnalystAgent.js';
import { transactionAgent } from './agents/transactionAgent.js';
import { getPgStore } from './storage.js';
import { ledgerWorkflow } from './workflows/ledgerWorkflow.js';

const storage = getPgStore();

export const mastra = new Mastra({
  agents: {
    transactionAgent,
    habitAnalystAgent,
    budgetAgent,
    decisionAdvisorAgent,
  },
  workflows: {
    ledgerWorkflow,
  },
  ...(storage ? { storage } : {}),
});
