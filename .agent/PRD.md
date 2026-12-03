# Product Requirements Document — LedgerMind

> **Status:** Draft v0.1 · **Working name:** LedgerMind · **Phase:** 1 (landing page + PRD)
> System architecture is **not yet planned**; items marked _TBD_ are intentionally undecided.

## 1. Overview

LedgerMind is an AI-powered personal financial agent. It fetches transactions from a user's bank account, analyzes their spending habits, and tells them how much each budget should be and which financial decisions they should make next.

## 2. Problem Statement

People have the data to manage money well (their bank transactions) but not the time or expertise to analyze it. As a result they:

- track spending manually, or not at all;
- do not know where their money actually goes;
- set budgets by guesswork that does not match their behavior;
- make financial decisions on instinct.

## 3. Target Users

- Individuals who want to understand and control their personal spending.
- Users with at least one bank account whose transactions can be accessed digitally.
- People who do not want to maintain spreadsheets or budgeting apps by hand.

_Detailed personas and region/bank coverage: TBD._

## 4. Goals and Non-Goals

**Goals**
- Remove manual transaction tracking.
- Give users a clear view of their spending habits.
- Provide personalized budget recommendations.
- Provide understandable guidance on financial decisions.

**Non-goals (for now)**
- Moving money, paying bills, or executing transactions.
- Business or multi-user accounting.
- Regulated financial/investment advice claims _(legal review TBD)_.

## 5. Functional Requirements

| ID | Requirement | Phase |
| :-- | :-- | :-- |
| F1 | **Bank transaction fetching:** connect a bank account (read-only) and retrieve transactions automatically. | Future |
| F2 | **Spending habit analysis:** categorize transactions, detect recurring costs and spending patterns over time. | Future |
| F3 | **Budget recommendations:** suggest a budget amount per category based on the user's own history and income. | Future |
| F4 | **Decision guidance:** recommend financial decisions (e.g. what to cut, save, or prioritize) with a plain-language explanation. | Future |
| F5 | **Landing page:** explain the product, show a before/after comparison, and offer a Get Started call to action. | **Phase 1** |

## 6. Before vs. After

| Area | Before LedgerMind | After LedgerMind |
| :-- | :-- | :-- |
| Tracking transactions | Manual statements, notes, spreadsheets | Fetched automatically from the bank |
| Understanding habits | Vague feeling money disappears | Clear breakdown of spending patterns |
| Setting budgets | Round-number guesses | Suggestions based on actual behavior |
| Making decisions | Instinct, often after the fact | Guided, explained recommendations |
| Time spent | Hours of manual tracking | Minutes reviewing recommendations |
| Financial confidence | Uncertainty | Clear picture of where you stand |

## 7. Phase 1 Scope: Landing Page

**In scope**
- Single-page React landing page: navigation, hero, how it works, capabilities, before/after comparison, final call to action, footer.
- A **Get Started** button (navbar, hero, final CTA) that opens a dialog stating that sign-up is not available yet and outlining the planned onboarding steps.
- Visual design following `.agent/DESIGN.md` (near-black canvas, Inter / JetBrains Mono, restrained red accent).

**Out of scope**
- Backend, authentication, database, bank integration, AI engine, dashboard, additional pages.

**Content integrity:** the example figures in the hero are labeled as illustrative; the page must not display fabricated user metrics, testimonials, or claims about security certifications.

## 8. Future Phases (all TBD)

1. System architecture and technology choices.
2. Bank connectivity (provider/aggregator, supported regions).
3. Analysis and recommendation engine (AI/LLM approach, evaluation).
4. Authentication, data storage, and onboarding flow.
5. User dashboard and notifications.

## 9. Non-Functional Requirements

- **Security and privacy:** read-only bank access, minimal data retention, user control to disconnect and delete data, encryption in transit and at rest _(details TBD)_.
- **Accessibility:** WCAG AA contrast, full keyboard operability with visible focus, semantic landmarks, reduced-motion support.
- **Responsiveness:** no horizontal page overflow from narrow phone to wide desktop; comparison table adapts to a stacked layout.
- **Performance:** fast first render; fonts loaded with `display=swap`.
- **Design:** consistent with `.agent/DESIGN.md` tokens.

## 10. Success Metrics (proposed)

- Phase 1: Get Started click-through rate; scroll depth to the comparison section.
- Later phases: connected accounts, budget adoption, recommendation acceptance _(targets TBD)_.

## 11. Open Questions

1. Which countries/banks and which bank-data provider will be supported first?
2. How will recommendations be generated and validated for accuracy and safety?
3. What disclaimers or regulatory constraints apply to financial guidance?
4. Is the product name "LedgerMind" final?
5. What is the monetization model?
6. Which platforms: web only, or mobile as well?
