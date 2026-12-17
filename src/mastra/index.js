import { Mastra } from '@mastra/core';
import { budgetAgent } from './agents/budgetAgent.js';
import { decisionAdvisorAgent } from './agents/decisionAdvisorAgent.js';
import { financeAgent } from './agents/financeAgent.js';
import { habitAnalystAgent } from './agents/habitAnalystAgent.js';
import { transactionAgent } from './agents/transactionAgent.js';
import { getPgStore } from './storage.js';
import { affordabilityWorkflow } from './workflows/affordabilityWorkflow.js';
import { financialHealthWorkflow } from './workflows/financialHealthWorkflow.js';
import { ledgerWorkflow } from './workflows/ledgerWorkflow.js';
import { monthlyAnalysisWorkflow } from './workflows/monthlyAnalysisWorkflow.js';

const storage = getPgStore();

export const mastra = new Mastra({
  agents: {
    transactionAgent,
    habitAnalystAgent,
    budgetAgent,
    decisionAdvisorAgent,
    financeAgent,
  },
  workflows: {
    ledgerWorkflow,
    affordabilityWorkflow,
    monthlyAnalysisWorkflow,
    financialHealthWorkflow,
  },
  ...(storage ? { storage } : {}),
});
