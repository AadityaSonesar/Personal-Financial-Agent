'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import ChatMarkdown from './ChatMarkdown.jsx';
import FinanceChatCards from './FinanceChatCards.jsx';
import LiquidGlass from './LiquidGlass.jsx';
import ImportFinancialDataModal from './ImportFinancialDataModal.jsx';
import PdfImportModal from './PdfImportModal.jsx';
import WorkspaceShell from './WorkspaceShell.jsx';

const SUGGESTED_PROMPTS = [
  'Can I afford a ₹60,000 laptop?',
  'How much did I spend this month?',
  "What's my remaining food budget?",
  'Where does most of my money go?',
  'Compare my spending with last month.',
  'How much can I save?',
  'Find my recurring subscriptions.',
];

const parseJsonSafe = (str, fallback) => {
  if (!str) return fallback;
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
};

export default function FinanceChatView({
  user = null,
  hasTransactions = true,
  initialThreads = [],
  initialMessages = [],
  initialThreadId = null,
  initialBalances = null,
  initialGoals = [],
}) {
  const scrollEndRef = useRef(null);
  const abortRef = useRef(null);

  const [hasTx, setHasTx] = useState(hasTransactions);
  const [importNotice, setImportNotice] = useState('');
  const [threads, setThreads] = useState(initialThreads);
  const [activeThreadId, setActiveThreadId] = useState(initialThreadId);
  const [messages, setMessages] = useState(() =>
    initialMessages.map((m) => ({
      id: m.id,
      role: m.role,
      content: m.content,
      toolCalls: parseJsonSafe(m.toolCallsJson, []),
      cards: parseJsonSafe(m.cardsJson, []),
    })),
  );
  const [followUps, setFollowUps] = useState([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [activeTools, setActiveTools] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');

  // Financial profile & goals drawer state
  const [balances, setBalances] = useState(initialBalances);
  const [goals, setGoals] = useState(initialGoals);
  const [showContextPanel, setShowContextPanel] = useState(false);
  const [availCashInput, setAvailCashInput] = useState(
    initialBalances?.availableBankBalancePaise != null
      ? String(Math.round(initialBalances.availableBankBalancePaise / 100))
      : '',
  );
  const [ledgerInput, setLedgerInput] = useState(
    initialBalances?.ledgerBalancePaise != null
      ? String(Math.round(initialBalances.ledgerBalancePaise / 100))
      : '',
  );
  const [reserveInput, setReserveInput] = useState(
    initialBalances?.protectedReservePaise != null
      ? String(Math.round(initialBalances.protectedReservePaise / 100))
      : '',
  );
  const [incomeEstInput, setIncomeEstInput] = useState(
    initialBalances?.monthlyIncomeEstimatePaise != null
      ? String(Math.round(initialBalances.monthlyIncomeEstimatePaise / 100))
      : '',
  );
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSavedMsg, setProfileSavedMsg] = useState('');
  const [goalName, setGoalName] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [savingGoal, setSavingGoal] = useState(false);

  useEffect(() => {
    setHasTx(hasTransactions);
  }, [hasTransactions]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, streaming]);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  const refreshThreads = useCallback(async () => {
    try {
      const res = await fetch('/api/chat/threads');
      const json = await res.json();
      if (json.ok && Array.isArray(json.threads)) {
        setThreads(json.threads);
      }
    } catch {
      // Ignore background refresh errors
    }
  }, []);

  const selectThread = async (threadId) => {
    if (streaming || !threadId) return;
    setErrorMsg('');
    setFollowUps([]);
    try {
      const res = await fetch(`/api/chat/threads/${threadId}`);
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || 'Could not load conversation.');
      setActiveThreadId(threadId);
      setMessages(
        (json.messages || []).map((m) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          toolCalls: parseJsonSafe(m.toolCallsJson, []),
          cards: parseJsonSafe(m.cardsJson, []),
        })),
      );
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to load conversation.');
    }
  };

  const handleNewChat = () => {
    if (streaming) return;
    setActiveThreadId(null);
    setMessages([]);
    setFollowUps([]);
    setErrorMsg('');
  };

  const handleDeleteThread = async (threadId) => {
    if (streaming || !threadId) return;
    try {
      const res = await fetch(`/api/chat/threads/${threadId}`, { method: 'DELETE' });
      const json = await res.json();
      if (res.ok && json.ok) {
        setThreads((cur) => cur.filter((t) => t.id !== threadId));
        if (activeThreadId === threadId) {
          handleNewChat();
        }
      }
    } catch {
      setErrorMsg('Failed to delete conversation.');
    }
  };

  const sendMessage = async (promptText) => {
    const trimmed = String(promptText ?? input).trim();
    if (!trimmed || streaming) return;

    setInput('');
    setErrorMsg('');
    setStreaming(true);
    setActiveTools([]);
    setFollowUps([]);

    const tempUserId = `u-${Date.now()}`;
    const tempAssistantId = `a-${Date.now()}`;

    setMessages((cur) => [
      ...cur,
      { id: tempUserId, role: 'user', content: trimmed, toolCalls: [], cards: [] },
      { id: tempAssistantId, role: 'assistant', content: '', toolCalls: [], cards: [], pending: true },
    ]);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/x-ndjson',
        },
        body: JSON.stringify({
          message: trimmed,
          ...(activeThreadId ? { threadId: activeThreadId } : {}),
        }),
        signal: controller.signal,
      });

      const contentType = res.headers.get('content-type') || '';
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || 'Chat request failed.');
      }

      if (contentType.includes('application/x-ndjson') && res.body) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        const processLine = (line) => {
          const t = line.trim();
          if (!t) return;
          const evt = JSON.parse(t);

          if (evt.type === 'thread') {
            setActiveThreadId(evt.threadId);
          } else if (evt.type === 'reset') {
            setActiveTools([]);
            setMessages((cur) =>
              cur.map((m) =>
                m.id === tempAssistantId ? { ...m, content: '', cards: [] } : m,
              ),
            );
          } else if (evt.type === 'tool_start') {
            setActiveTools((cur) =>
              cur.some((x) => x.toolName === evt.toolName)
                ? cur
                : [...cur, { toolName: evt.toolName, done: false }],
            );
          } else if (evt.type === 'tool_result') {
            setActiveTools((cur) =>
              cur.map((x) => (x.toolName === evt.toolName ? { ...x, done: true } : x)),
            );
            if (evt.card) {
              const cardKey = `${evt.card.kind}:${String(evt.card.title || '').trim().toLowerCase()}`;
              setMessages((cur) =>
                cur.map((m) => {
                  if (m.id !== tempAssistantId) return m;
                  const filtered = m.cards.filter(
                    (c) => `${c.kind}:${String(c.title || '').trim().toLowerCase()}` !== cardKey,
                  );
                  return { ...m, cards: [...filtered, evt.card] };
                }),
              );
            }
          } else if (evt.type === 'text_delta') {
            setMessages((cur) =>
              cur.map((m) =>
                m.id === tempAssistantId
                  ? { ...m, content: `${m.content}${evt.text || ''}` }
                  : m,
              ),
            );
          } else if (evt.type === 'complete') {
            setActiveThreadId(evt.threadId);
            setFollowUps(evt.followUps || []);
            setMessages((cur) =>
              cur.map((m) =>
                m.id === tempAssistantId
                  ? {
                      id: evt.assistantMessageId || tempAssistantId,
                      role: 'assistant',
                      content: evt.content,
                      toolCalls: evt.toolCalls || [],
                      cards: evt.cards || m.cards,
                      pending: false,
                    }
                  : m,
              ),
            );
          } else if (evt.type === 'error') {
            throw new Error(evt.error || 'Agent execution failed.');
          }
        };

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';
          for (const line of lines) processLine(line);
        }
        if (buffer.trim()) processLine(buffer);
      } else {
        const json = await res.json();
        setActiveThreadId(json.threadId);
        setFollowUps(json.followUps || []);
        setMessages((cur) =>
          cur.map((m) =>
            m.id === tempAssistantId
              ? {
                  id: json.assistantMessageId || tempAssistantId,
                  role: 'assistant',
                  content: json.content,
                  toolCalls: json.toolCalls || [],
                  cards: json.cards || [],
                  pending: false,
                }
              : m,
          ),
        );
      }

      refreshThreads();
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setErrorMsg(err?.message || 'Failed to get response from agent.');
      setMessages((cur) => cur.filter((m) => m.id !== tempAssistantId));
    } finally {
      setStreaming(false);
      setActiveTools([]);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (savingProfile) return;
    setSavingProfile(true);
    setErrorMsg('');
    setProfileSavedMsg('');
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          availableCashInr: availCashInput.trim() === '' ? null : Number(availCashInput),
          ledgerBalanceInr: ledgerInput.trim() === '' ? null : Number(ledgerInput),
          protectedReserveInr: reserveInput.trim() === '' ? null : Number(reserveInput),
          monthlyIncomeEstimateInr: incomeEstInput.trim() === '' ? null : Number(incomeEstInput),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || 'Failed to save balances.');
      setBalances(json.balances);
      setProfileSavedMsg('Balances saved! You can now re-run or ask affordability questions.');
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to save financial context.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddGoal = async (e) => {
    e.preventDefault();
    if (savingGoal || !goalName.trim() || !goalTarget) return;
    setSavingGoal(true);
    try {
      const res = await fetch('/api/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: goalName.trim(),
          targetInr: Number(goalTarget),
          savedInr: 0,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || 'Failed to add savings goal.');
      setGoals(json.goals || []);
      setGoalName('');
      setGoalTarget('');
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to add savings goal.');
    } finally {
      setSavingGoal(false);
    }
  };

  const handleDeleteGoal = async (goalId) => {
    try {
      const res = await fetch(`/api/goals?id=${encodeURIComponent(goalId)}`, { method: 'DELETE' });
      const json = await res.json();
      if (res.ok && json.ok) {
        setGoals(json.goals || []);
      }
    } catch {
      // Ignore
    }
  };

  const balanceLabel = balances?.balancesConfigured
    ? `Available: ${balances.availableBankBalanceFormatted}`
    : '';

  return (
    <WorkspaceShell mainId="assistant" user={user}>
      <div className="dash-overview-head">
        <div>
          <h1>Finance Intelligence Assistant</h1>
        </div>
        <div className="dash-head-actions">
          {balanceLabel && <span className="dash-badge">{balanceLabel}</span>}
          {hasTx ? (
            <PdfImportModal
              onImported={() => setHasTx(true)}
              onImportNotice={setImportNotice}
            />
          ) : (
            <ImportFinancialDataModal
              initialBalances={balances}
              onImported={() => setHasTx(true)}
              onImportNotice={setImportNotice}
              onBalanceSaved={(b) => setBalances(b)}
            />
          )}
          <button
            type="button"
            className="btn"
            onClick={() => setShowContextPanel((v) => !v)}
          >
            {showContextPanel ? 'Hide Balances & Goals' : 'Balances & Goals'}
          </button>
          <Link href="/dashboard" className="btn">Overview</Link>
        </div>
      </div>

      {importNotice && (
        <div className="dash-dialog-alert is-success dash-notice-row" role="status">
          <span>{importNotice}</span>
          <button
            type="button"
            className="dash-notice-dismiss"
            onClick={() => setImportNotice('')}
            aria-label="Dismiss notice"
          >
            Dismiss
          </button>
        </div>
      )}

      {errorMsg && <p className="dash-dialog-alert is-error">{errorMsg}</p>}

      {showContextPanel && (
        <LiquidGlass
          as="section"
          className="dash-glass-card chat-context-drawer"
          variant="regular"
          refractive={false}
          radius={18}
        >
          <div className="chat-context-grid">
            <form className="chat-context-form" onSubmit={handleSaveProfile}>
              <h3>Account Balances &amp; Reserve</h3>
              <p className="dash-dialog-sub">
                Used strictly for affordability &amp; month-end calculations (never invented if blank).
              </p>
              <div className="chat-context-fields">
                <label>
                  <span>Available Bank Balance (₹)</span>
                  <input
                    type="number"
                    min="0"
                    className="dash-input num"
                    placeholder="e.g. 95000"
                    value={availCashInput}
                    onChange={(e) => setAvailCashInput(e.target.value)}
                  />
                </label>
                <label>
                  <span>Protected Minimum Reserve (₹)</span>
                  <input
                    type="number"
                    min="0"
                    className="dash-input num"
                    placeholder="e.g. 30000"
                    value={reserveInput}
                    onChange={(e) => setReserveInput(e.target.value)}
                  />
                </label>
                <label>
                  <span>Ledger Balance (₹, optional)</span>
                  <input
                    type="number"
                    min="0"
                    className="dash-input num"
                    placeholder="Optional"
                    value={ledgerInput}
                    onChange={(e) => setLedgerInput(e.target.value)}
                  />
                </label>
                <label>
                  <span>Monthly Income Est. (₹, optional)</span>
                  <input
                    type="number"
                    min="0"
                    className="dash-input num"
                    placeholder="Optional"
                    value={incomeEstInput}
                    onChange={(e) => setIncomeEstInput(e.target.value)}
                  />
                </label>
              </div>
              {profileSavedMsg && <p className="dash-dialog-alert is-success">{profileSavedMsg}</p>}
              <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                {savingProfile ? 'Saving...' : 'Save Balances'}
              </button>
            </form>

            <div className="chat-context-form">
              <h3>Savings Goals ({goals.length})</h3>
              <form className="chat-goal-add" onSubmit={handleAddGoal}>
                <input
                  type="text"
                  className="dash-input"
                  placeholder="Goal name (e.g. Emergency Fund)"
                  value={goalName}
                  onChange={(e) => setGoalName(e.target.value)}
                />
                <input
                  type="number"
                  min="1"
                  className="dash-input num"
                  placeholder="Target ₹"
                  value={goalTarget}
                  onChange={(e) => setGoalTarget(e.target.value)}
                />
                <button type="submit" className="btn" disabled={savingGoal}>
                  {savingGoal ? 'Adding...' : 'Add'}
                </button>
              </form>
              {goals.length > 0 && (
                <ul className="chat-goals-mini">
                  {goals.map((g) => (
                    <li key={g.id}>
                      <span>{g.name} ({g.targetFormatted})</span>
                      <button type="button" className="ai-link-btn" onClick={() => handleDeleteGoal(g.id)}>
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </LiquidGlass>
      )}

      <div className="chat-layout">
        <LiquidGlass
          as="aside"
          className="dash-glass-card chat-sidebar"
          variant="regular"
          refractive={false}
          radius={18}
          aria-label="Conversations"
        >
          <button type="button" className="btn btn-primary chat-new-btn" onClick={handleNewChat}>
            + New Conversation
          </button>

          <div className="chat-thread-list">
            {threads.length === 0 ? (
              <p className="dash-dialog-sub">No saved conversations yet.</p>
            ) : (
              threads.map((t) => (
                <div
                  key={t.id}
                  className={`chat-thread-item ${activeThreadId === t.id ? 'is-active' : ''}`}
                >
                  <button
                    type="button"
                    className="chat-thread-select"
                    onClick={() => selectThread(t.id)}
                  >
                    {t.title || 'Conversation'}
                  </button>
                  <button
                    type="button"
                    className="chat-thread-del"
                    aria-label={`Delete ${t.title}`}
                    onClick={() => handleDeleteThread(t.id)}
                  >
                    ×
                  </button>
                </div>
              ))
            )}
          </div>
        </LiquidGlass>

        <LiquidGlass
          as="section"
          className="dash-glass-card chat-main"
          variant="regular"
          refractive={false}
          radius={18}
          aria-label="Financial assistant chat"
        >
          <div className="chat-messages">
            {messages.length === 0 ? (
              <div className="chat-empty">
                <span className="dash-eyebrow">Mastra Deterministic Intelligence</span>
                <h2>Ask anything about your money</h2>
                <p>
                  Grounded strictly in your Neon transactions, budgets, recurring bills, balances, and savings goals — with scenario memory for follow-up questions.
                </p>
                <div className="chat-prompts-grid">
                  {SUGGESTED_PROMPTS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      className="chat-prompt-chip"
                      onClick={() => sendMessage(p)}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((m) => (
                <div key={m.id} className={`chat-msg is-${m.role}`}>
                  <div className="chat-msg-bubble">
                    {m.role === 'assistant' && m.toolCalls?.length > 0 && (
                      <div className="chat-tools-bar">
                        {m.toolCalls.map((tc, i) => (
                          <span key={`${tc.toolName}-${i}`} className="chat-tool-badge">
                            {tc.toolName}
                          </span>
                        ))}
                      </div>
                    )}
                    {m.content ? (
                      m.role === 'assistant' ? (
                        <ChatMarkdown text={m.content} />
                      ) : (
                        <div className="chat-msg-text">{m.content}</div>
                      )
                    ) : (
                      <div className="chat-msg-text">Analyzing your financial records...</div>
                    )}
                    {m.cards?.length > 0 && (
                      <FinanceChatCards
                        cards={m.cards}
                        onConfigureBalances={() => {
                          setProfileSavedMsg('');
                          setShowContextPanel(true);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                      />
                    )}
                  </div>
                </div>
              ))
            )}

            {streaming && activeTools.length > 0 && (
              <div className="chat-tools-live" role="status">
                {activeTools.map((t) => (
                  <span key={t.toolName} className={`chat-tool-badge ${t.done ? 'is-done' : 'is-running'}`}>
                    {t.done ? '✓' : '…'} {t.toolName}
                  </span>
                ))}
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {followUps.length > 0 && !streaming && (
            <div className="chat-followups">
              {followUps.map((q) => (
                <button
                  key={q}
                  type="button"
                  className="chat-prompt-chip"
                  onClick={() => sendMessage(q)}
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          <form
            className="chat-composer"
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
          >
            <input
              type="text"
              className="dash-input chat-composer-input"
              placeholder='Ask e.g. "Can I afford a ₹60,000 laptop?" or "What did I spend on food this month?"'
              aria-label="Ask a financial question"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={streaming}
            />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={streaming || !input.trim()}
            >
              {streaming ? 'Thinking...' : 'Ask'}
            </button>
          </form>
        </LiquidGlass>
      </div>
    </WorkspaceShell>
  );
}
