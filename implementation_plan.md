# LedgerMind — AI Agent Architecture & Implementation Plan

> **Scope:** Defines the finalized multi-agent architecture for LedgerMind aligned with [PRD.md](file:///e:/VESIT/AI%20Fincance/.agent/PRD.md) (Requirements F1–F4) and the existing Next.js `/dashboard` UI in [Dashboard.jsx](file:///e:/VESIT/AI%20Fincance/src/components/Dashboard.jsx).

---

## 1. Finalized Stack & Architecture Decisions

| Layer | Selection | Notes |
|---|---|---|
| **Database & ORM** | **Neon PostgreSQL** + **Drizzle ORM** (`drizzle-orm`, `@neondatabase/serverless`, `drizzle-kit`) | Exact decimal/integer financial math, date-range queries, fast serverless cold starts |
| **Agent Runtime** | **Mastra** (`@mastra/core`, `@mastra/pg`, `@mastra/memory`, `zod`) | Mastra Agents + Mastra Workflows + `@mastra/pg` storage/memory on Neon from day 1 |
| **LLM Provider** | **Groq API** (`@ai-sdk/groq`) | Dual-model routing for speed + reasoning quality |
| **Model Routing** | `llama-3.1-8b-instant` (categorization) + `llama-3.3-70b-versatile` (reasoning) | Fast 8B for bulk narration cleanup; 70B for habits, budgets & decisions |
| **Data Ingestion** | **In-browser PDF (`pdfjs-dist`) + client PII masking** (optional) + **Account Aggregator** | Sensitive numbers stripped in browser before upload; AA adapter shares same normalized schema |
| **Authentication** | **Deferred to final phase** (`AUTH_BYPASSED = true` in [auth.js](file:///e:/VESIT/AI%20Fincance/src/lib/auth.js)) | Every table carries `userId` (defaulting to a local demo ID) for zero-rewrite auth later |

### Core Guardrails
1. **Deterministic math in code, LLMs for reasoning & language:** Totals, percentages, recurring cadence, and budget thresholds (`On track`, `Watch`, `Over`) are computed deterministically in code.
2. **Client-side PII protection:** Account numbers, IFSC/routing codes, UPI IDs, card numbers, phone numbers, and PANs are masked in the browser before reaching Next.js API routes or Groq.
3. **Strict read-only & non-advisory boundaries:** Agents never initiate payments or give regulated investment/stock advice.

---

## 2. Mastra Agent Roster

| Agent | Model | PRD | Primary Responsibility | Feeds Dashboard Surface |
|---|---|---|---|---|
| **LedgerWorkflow** | Mastra Workflow | F1–F4 | Coordinates `TransactionAgent` → deterministic metrics → `HabitAnalystAgent` / `BudgetAgent` / `DecisionAdvisorAgent` → `ComplianceGuardrail` | All `/dashboard` & API routes |
| **TransactionAgent** | `llama-3.1-8b-instant` | F1 | Cleans masked bank narrations, runs rule-first + LLM-fallback categorization, detects recurring payments | Recent Activity, Expense Breakdown |
| **HabitAnalystAgent** | `llama-3.3-70b-versatile` | F2 | Explains spending velocity, recurring leaks, and 0–100 Financial Health score drivers | KPI Sparklines, Spending & Income Growth |
| **BudgetAgent** | `llama-3.3-70b-versatile` | F3 | Calibrates history-grounded monthly category caps & `On track` / `Watch` / `Over` rationales | Recommended Budgets, Health KPI |
| **DecisionAdvisorAgent** | `llama-3.3-70b-versatile` | F4 | Ranks concrete `₹/mo` savings actions, runs what-if affordability checks, learns from `Accept` / `Dismiss` via `@mastra/memory` | Suggested Next Decisions, Net Savings |
| **ComplianceGuardrail** | Deterministic + Policy | Safety | Double-checks PII masking, verifies all cited `₹` / `%` figures against Drizzle ledger totals, enforces read-only policy | Gate before Neon write & UI response |

---

## 3. System & Data Flow

```mermaid
flowchart TD
  Browser["Browser (pdfjs-dist + Client PII Masking)"] -->|"Masked Rows (Optional PDF)"| AnalyzeAPI["Next.js API (/api/agents/analyze)"]
  AA["Account Aggregator Feed"] -->|"Read-Only Bank Sync"| AnalyzeAPI
  UserAsk["Dashboard Q&A"] -->|"POST /api/agents/ask"| Workflow["Mastra LedgerWorkflow"]
  AnalyzeAPI --> Workflow
  Workflow -->|"8B Model"| TxAgent["TransactionAgent"]
  TxAgent -->|"Clean Ledger"| Metrics["Deterministic Metrics Engine"]
  Metrics -->|"70B Model"| Habit["HabitAnalystAgent"]
  Metrics -->|"70B Model"| Budget["BudgetAgent"]
  Habit --> Decision["DecisionAdvisorAgent (70B + @mastra/memory)"]
  Budget --> Decision
  Decision --> Guard["ComplianceGuardrail (Math & Policy Check)"]
  Guard -->|"Verified Rows + Snapshots"| Neon[("Neon Postgres (Drizzle + @mastra/pg)")]
  Neon -->|"GET /api/dashboard"| Dashboard["/dashboard UI"]
```

---

## 4. Proposed Next.js & Mastra File Structure

```text
src/
├── lib/
│   ├── auth.js                     # AUTH_BYPASSED = true (swap for real session in final phase)
│   └── pdfMasker.js                # Client-side pdfjs-dist extraction + regex PII masking
├── db/
│   ├── index.js                    # @neondatabase/serverless + Drizzle client
│   └── schema.js                   # transactions, budgets, decisions, merchant_rules, statements
├── server/
│   ├── finance/
│   │   ├── metrics.js              # Deterministic KPI, sparkline, growth & 0–100 health score
│   │   └── rules.js                # Fast merchant/category keyword classifier
│   └── ingestion/
│       └── aaAdapter.js            # Account Aggregator normalization adapter
├── mastra/
│   ├── index.js                    # Mastra instance + @mastra/pg PostgresStore & Memory
│   ├── agents/
│   │   ├── transactionAgent.js     # groq('llama-3.1-8b-instant')
│   │   ├── habitAnalystAgent.js    # groq('llama-3.3-70b-versatile')
│   │   ├── budgetAgent.js          # groq('llama-3.3-70b-versatile')
│   │   └── decisionAdvisorAgent.js # groq('llama-3.3-70b-versatile') + Memory
│   ├── workflows/
│   │   └── ledgerWorkflow.js       # End-to-end analysis pipeline
│   └── guardrail.js                # Server-side PII check + numeric/policy verification
└── app/
    └── api/
        ├── dashboard/route.js      # GET verified snapshot for Dashboard.jsx
        └── agents/
            ├── analyze/route.js    # POST masked PDF rows or AA sync -> LedgerWorkflow
            └── ask/route.js        # POST conversational Q&A + what-if checks
```

---

## 5. Neon Storage Layout

| Store | Tables | Purpose |
|---|---|---|
| **Drizzle App Tables** | `transactions`, `budgets`, `decisions`, `merchant_rules`, `statements` | Single source of truth for financial math, budgets, and user feedback (all scoped by `userId`) |
| **Mastra (`@mastra/pg`)** | `mastra_threads`, `mastra_messages`, `mastra_workflow_snapshot`, `mastra_traces` | Persists agent conversation memory, workflow state, and observability traces in the same Neon database |

---

## 6. Phased Rollout Checklist

- **Phase 0 — Neon Agent Setup (Current):** Install Neon CLI, authenticate (`neon login`), install Neon skills + MCP server, and provision the Neon database + `DATABASE_URL`.
- **Phase 1 — Database & Deterministic Core:** Install `drizzle-orm`, `@neondatabase/serverless`, `@mastra/core`, `@mastra/pg`, `@mastra/memory`, `@ai-sdk/groq`, `zod`, `pdfjs-dist`; push Drizzle schema to Neon; wire `GET /api/dashboard` to real Neon rows.
- **Phase 2 — Client PDF Masker + `TransactionAgent` (F1):** Build `pdfMasker.js` in-browser extractor/masker, `rules.js`, and `TransactionAgent` (`llama-3.1-8b-instant`) with deduplication and recurring detection.
- **Phase 3 — Mastra Workflow + Reasoning Agents (F2–F4) & Guardrail:** Wire `HabitAnalystAgent`, `BudgetAgent`, `DecisionAdvisorAgent` (`llama-3.3-70b-versatile` + `@mastra/memory`), `ComplianceGuardrail`, and persisted `Accept` / `Dismiss` decisions.
- **Phase 4 — Account Aggregator & Auth (Final):** Connect live Account Aggregator sync, add the in-dashboard Q&A drawer (`POST /api/agents/ask`), and replace `AUTH_BYPASSED = true` in [auth.js](file:///e:/VESIT/AI%20Fincance/src/lib/auth.js) with full authentication.

---

## 7. Verification Plan

- **Deterministic math tests:** Verify `metrics.js` KPI totals, growth bars, category slices, and 0–100 Health scores match raw Neon `transactions` sums exactly.
- **Client PDF masking tests:** Verify raw account numbers, IFSC, UPI IDs, phone numbers, and PANs never appear in payloads sent to `/api/agents/analyze`.
- **Guardrail & build checks:** Verify hallucinated `₹` amounts are caught by `guardrail.js` and `npm run build` (`next build`) passes cleanly at every phase.
