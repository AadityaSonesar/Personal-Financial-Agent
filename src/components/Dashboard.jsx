'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useGlassCards } from '../hooks/useLiquidGlass.js';
import { isDarkScheme, subscribeTheme } from '../utils/theme.js';
import FluidCursor from './FluidCursor.jsx';
import Navbar from './Navbar.jsx';

const DASH_LINKS = [
  { href: '#overview', label: 'Overview' },
  { href: '#growth', label: 'Growth' },
  { href: '#recent-activity', label: 'Recent activity' },
];

const KPIS = [
  {
    id: 'balance',
    label: 'Balance',
    value: '₹2,48,500',
    delta: '+6.4%',
    positive: true,
    tone: 'green',
    history: [192000, 204000, 211000, 224500, 233000, 248500],
  },
  {
    id: 'expenses',
    label: 'Expenses',
    value: '₹46,850',
    delta: '-2.4%',
    positive: false,
    tone: 'red',
    history: [52400, 50100, 48900, 49400, 48000, 46850],
  },
  {
    id: 'income',
    label: 'Income',
    value: '₹95,000',
    delta: '+4.1%',
    positive: true,
    tone: 'green',
    history: [86000, 88500, 91200, 91200, 92000, 95000],
  },
  {
    id: 'health',
    label: 'Financial Health',
    value: '84 / 100',
    delta: '+5 pts',
    positive: true,
    tone: 'green',
    history: [71, 74, 76, 79, 81, 84],
  },
];

const GROWTH_SERIES = {
  '7d': {
    delta: '+8.4%',
    max: 25000,
    ticks: ['25k', '20k', '15k', '10k', '5k'],
    points: [
      { label: 'Mon', full: 'Mar 24', income: 12000, expense: 6400 },
      { label: 'Tue', full: 'Mar 25', income: 14500, expense: 8200 },
      { label: 'Wed', full: 'Mar 26', income: 18400, expense: 7100 },
      { label: 'Thu', full: 'Mar 27', income: 11200, expense: 6800 },
      { label: 'Fri', full: 'Mar 28', income: 23500, expense: 9400 },
      { label: 'Sat', full: 'Mar 29', income: 6200, expense: 5300 },
      { label: 'Sun', full: 'Mar 30', income: 9200, expense: 3650 },
    ],
  },
  '1m': {
    delta: '+11.2%',
    max: 40000,
    ticks: ['40k', '30k', '20k', '10k', '5k'],
    points: [
      { label: 'W1', full: 'Week 1', income: 32000, expense: 14200 },
      { label: 'W2', full: 'Week 2', income: 19500, expense: 11800 },
      { label: 'W3', full: 'Week 3', income: 26400, expense: 9900 },
      { label: 'W4', full: 'Week 4', income: 36800, expense: 10950 },
      { label: 'W5', full: 'Week 5', income: 14200, expense: 6400 },
      { label: 'W6', full: 'Week 6', income: 22100, expense: 8700 },
      { label: 'W7', full: 'Week 7', income: 28900, expense: 9200 },
    ],
  },
  '3m': {
    delta: '+14.6%',
    max: 110000,
    ticks: ['110k', '85k', '60k', '35k', '10k'],
    points: [
      { label: 'Oct', full: 'October', income: 86000, expense: 52400 },
      { label: 'Nov', full: 'November', income: 88500, expense: 50100 },
      { label: 'Dec', full: 'December', income: 91200, expense: 48900 },
      { label: 'Jan', full: 'January', income: 92000, expense: 49400 },
      { label: 'Feb', full: 'February', income: 95000, expense: 48000 },
      { label: 'Mar', full: 'March', income: 95000, expense: 46850 },
      { label: 'Proj', full: 'April Est.', income: 98500, expense: 44200 },
    ],
  },
};

const EXPENSE_CATEGORIES = [
  { name: 'Groceries', amount: 15930, pct: 34, key: 'green' },
  { name: 'Housing & Utilities', amount: 13120, pct: 28, key: 'red' },
  { name: 'Food delivery', amount: 7960, pct: 17, key: 'yellow' },
  { name: 'Transport', amount: 5620, pct: 12, key: 'blue' },
  { name: 'Subscriptions', amount: 4220, pct: 9, key: 'muted' },
];

const TRANSACTIONS = [
  { id: '1', date: '28/03/2026', iso: '2026-03-28', desc: 'Monthly Salary Credit', category: 'Income', type: 'Credit', amount: 95000, party: 'Employer Payroll', status: 'Completed' },
  { id: '2', date: '27/03/2026', iso: '2026-03-27', desc: 'Grocery Restock', category: 'Groceries', type: 'Debit', amount: 2480, party: 'Blinkit', status: 'Completed' },
  { id: '3', date: '25/03/2026', iso: '2026-03-25', desc: 'Electricity & Fiber', category: 'Housing & Utilities', type: 'Debit', amount: 3420, party: 'BESCOM / ACT', status: 'Completed' },
  { id: '4', date: '23/03/2026', iso: '2026-03-23', desc: 'Cloud & Media Bundle', category: 'Subscriptions', type: 'Debit', amount: 899, party: 'Apple / Spotify', status: 'Scheduled' },
  { id: '5', date: '21/03/2026', iso: '2026-03-21', desc: 'Dinner Delivery', category: 'Food delivery', type: 'Debit', amount: 1150, party: 'Swiggy', status: 'Completed' },
  { id: '6', date: '18/03/2026', iso: '2026-03-18', desc: 'Freelance Advisory', category: 'Income', type: 'Credit', amount: 12500, party: 'Studio Client', status: 'Pending' },
  { id: '7', date: '15/03/2026', iso: '2026-03-15', desc: 'Metro & Cab Rides', category: 'Transport', type: 'Debit', amount: 620, party: 'Uber / Namma', status: 'Completed' },
];

const formatINR = (n) => `₹${Math.abs(n).toLocaleString('en-IN')}`;

function Sparkline({ data, stroke, fill }) {
  const w = 136;
  const h = 56;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const pts = data.map((v, i) => [
    (i / (data.length - 1)) * (w - 8) + 4,
    h - 6 - ((v - min) / span) * (h - 14),
  ]);
  const linePath = pts.map(([px, py], i) => `${i ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L${pts[pts.length - 1][0].toFixed(1)} ${h} L${pts[0][0].toFixed(1)} ${h} Z`;
  const last = pts[pts.length - 1];

  return (
    <svg className="dash-spark-svg" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <path className="dash-spark-area" d={areaPath} fill={fill} fillOpacity="0.16" />
      <path
        className="dash-spark-line"
        pathLength="100"
        d={linePath}
        fill="none"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle className="dash-spark-dot" cx={last[0]} cy={last[1]} r="3" fill={stroke} />
    </svg>
  );
}

export default function Dashboard() {
  const bentoRef = useRef(null);
  const [dark, setDark] = useState(true);
  const [range, setRange] = useState('7d');
  const [activeBarIdx, setActiveBarIdx] = useState(4);
  const [hoveredBarIdx, setHoveredBarIdx] = useState(null);
  const [activeSliceIdx, setActiveSliceIdx] = useState(0);
  const [pieAnim, setPieAnim] = useState({ progress: 1, rotate: 0, scale: 1 });
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    setDark(isDarkScheme());
    return subscribeTheme(() => setDark(isDarkScheme()));
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPieAnim({ progress: 1, rotate: 0, scale: 1 });
      return undefined;
    }

    let raf = 0;
    const duration = 2300;
    const start = performance.now();

    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      if (t < 0.61) {
        const u = t / 0.61;
        const eased = 1 - Math.pow(1 - u, 3);
        setPieAnim({ progress: eased, rotate: 0, scale: 1 });
      } else if (t < 0.805) {
        const u = (t - 0.61) / 0.195;
        const bounce = 0.5 - 0.5 * Math.cos(u * Math.PI);
        setPieAnim({
          progress: 1 - 0.045 * bounce,
          rotate: -2.5 * bounce,
          scale: 1 - 0.015 * bounce,
        });
      } else {
        const u = (t - 0.805) / 0.195;
        const settle = 1 - Math.pow(1 - u, 2);
        setPieAnim({
          progress: 0.955 + 0.045 * settle,
          rotate: -2.5 * (1 - settle),
          scale: 0.985 + 0.015 * settle,
        });
      }
      if (t < 1) raf = requestAnimationFrame(tick);
    };

    setPieAnim({ progress: 0, rotate: 0, scale: 1 });
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useGlassCards(bentoRef, ':scope > .dash-glass-card');

  const palette = dark
    ? { green: '#59d499', red: '#ff6363', yellow: '#ffc533', blue: '#57c1ff', muted: '#9c9c9d' }
    : { green: '#157a4b', red: '#c83232', yellow: '#945d00', blue: '#0e6ba8', muted: '#525860' };

  const growth = GROWTH_SERIES[range];
  const activePoint = growth.points[activeBarIdx] || growth.points[0];
  const activeSlice = EXPENSE_CATEGORIES[activeSliceIdx] || EXPENSE_CATEGORIES[0];

  const radius = 82;
  const circumference = 2 * Math.PI * radius;
  let runningOffset = 0;

  const visibleTransactions = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = TRANSACTIONS.filter((tx) => {
      if (filterCat !== 'All' && tx.category !== filterCat) return false;
      if (q && !tx.desc.toLowerCase().includes(q) && !tx.party.toLowerCase().includes(q) && !tx.category.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'high') return b.amount - a.amount;
      if (sortBy === 'low') return a.amount - b.amount;
      return b.iso.localeCompare(a.iso);
    });
  }, [search, filterCat, sortBy]);

  return (
    <div id="root">
      <div className="page-bg" aria-hidden="true" />
      <FluidCursor />
      <Navbar
        logoHref="/"
        links={DASH_LINKS}
        action={<Link href="/" className="btn btn-primary">Back home</Link>}
      />

      <main className="dash-shell" id="overview">
        <div className="dash-overview-head">
          <h1>Overview</h1>
          <span className="dash-badge">Sample data · Auth bypassed</span>
        </div>

        <div className="dash-bento" ref={bentoRef}>
          {KPIS.map((kpi) => {
            const stroke = kpi.tone === 'red' ? palette.red : palette.green;
            return (
              <article key={kpi.id} className="dash-glass-card dash-kpi-card">
                <div className="dash-kpi-top">
                  <div>
                    <span className="dash-kpi-label">{kpi.label}</span>
                    <div className="dash-kpi-value-row">
                      <strong className="dash-kpi-value num">{kpi.value}</strong>
                      <span className={`dash-delta num ${kpi.positive ? 'pos' : 'neg'}`}>
                        {kpi.delta}
                      </span>
                    </div>
                  </div>
                </div>
                <Sparkline data={kpi.history} stroke={stroke} fill={stroke} />
              </article>
            );
          })}

          <section className="dash-glass-card dash-growth-card" id="growth" aria-labelledby="growth-heading">
            <div className="dash-card-head">
              <div className="dash-card-title">
                <h2 id="growth-heading">Spending &amp; Income Growth</h2>
                <span className="dash-delta pos num">{growth.delta}</span>
              </div>
              <div className="dash-segmented" role="group" aria-label="Timeframe">
                {['7d', '1m', '3m'].map((key) => (
                  <button
                    key={key}
                    type="button"
                    className={`dash-seg-btn ${range === key ? 'is-active' : ''}`}
                    onClick={() => {
                      setRange(key);
                      setActiveBarIdx(4);
                    }}
                  >
                    {key}
                  </button>
                ))}
              </div>
            </div>

            <div className="dash-growth-wrap">
              <div className="dash-growth-legend">
                <span className="dash-dot-label">
                  <span className="dash-dot" style={{ background: palette.green }} />
                  Income
                </span>
                <span className="dash-dot-label">
                  <span className="dash-dot" style={{ background: palette.red }} />
                  Spending
                </span>
              </div>

              <div className="dash-bar-chart">
                <div className="dash-y-axis" aria-hidden="true">
                  {growth.ticks.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
                <div className="dash-bars-grid" key={range} onMouseLeave={() => setHoveredBarIdx(null)}>
                  {growth.points.map((pt, idx) => {
                    const incH = Math.max(8, Math.round((pt.income / growth.max) * 100));
                    const expH = Math.max(8, Math.round((pt.expense / growth.max) * 100));
                    const peak = Math.max(incH, expH);
                    const isHovered = hoveredBarIdx === idx;
                    const edgeClass = idx === 0 ? 'is-left' : idx === growth.points.length - 1 ? 'is-right' : '';
                    return (
                      <button
                        key={pt.label}
                        type="button"
                        className={`dash-bar-col ${activeBarIdx === idx ? 'is-active' : ''}`}
                        style={{ '--peak': `${peak}%` }}
                        onMouseEnter={() => {
                          setActiveBarIdx(idx);
                          setHoveredBarIdx(idx);
                        }}
                        onFocus={() => {
                          setActiveBarIdx(idx);
                          setHoveredBarIdx(idx);
                        }}
                        onBlur={() => setHoveredBarIdx(null)}
                        onClick={() => setActiveBarIdx(idx)}
                        aria-label={`${pt.full}: Income ${formatINR(pt.income)}, Spending ${formatINR(pt.expense)}`}
                      >
                        {isHovered && (
                          <span className={`dash-bar-popover ${edgeClass}`} role="tooltip">
                            <strong>{pt.full}</strong>
                            <span className="num">Income <em className="pop-inc">{formatINR(pt.income)}</em></span>
                            <span className="num">Spending <em className="pop-exp">{formatINR(pt.expense)}</em></span>
                            <span className="num">Net <em>+{formatINR(pt.income - pt.expense)}</em></span>
                          </span>
                        )}
                        <span className="dash-bar-pair">
                          <span className="dash-bar income" style={{ height: `${incH}%` }} />
                          <span className="dash-bar expense" style={{ height: `${expH}%` }} />
                        </span>
                        <span className="dash-bar-label">{pt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="dash-tooltip">
                <strong>{activePoint.full}</strong>
                <span className="num">Income: {formatINR(activePoint.income)}</span>
                <span className="num">Spending: {formatINR(activePoint.expense)}</span>
                <span className="dash-delta pos num">
                  Net +{formatINR(activePoint.income - activePoint.expense)}
                </span>
              </div>
            </div>
          </section>

          <section className="dash-glass-card dash-pie-card" aria-labelledby="pie-heading">
            <div className="dash-card-head">
              <div className="dash-card-title">
                <h2 id="pie-heading">Expense Breakdown</h2>
              </div>
              <span className="dash-delta pos num">{activeSlice.pct}%</span>
            </div>

            <div className="dash-pie-stage">
              <div className="dash-pie-wrap">
                <svg
                  viewBox="0 0 220 220"
                  width="260"
                  height="260"
                  role="img"
                  aria-label="Expense categories"
                  style={{ transform: `rotate(${pieAnim.rotate}deg) scale(${pieAnim.scale})`, transformOrigin: 'center' }}
                >
                  {EXPENSE_CATEGORIES.map((cat, idx) => {
                    const startPct = runningOffset;
                    runningOffset += cat.pct;
                    const visiblePct = Math.max(0, Math.min(cat.pct, pieAnim.progress * 100 - startPct));
                    if (visiblePct <= 0) return null;
                    const dash = (visiblePct / 100) * circumference;
                    const offset = -((startPct / 100) * circumference);
                    const active = activeSliceIdx === idx;
                    return (
                      <circle
                        key={cat.name}
                        cx="110"
                        cy="110"
                        r={radius}
                        fill="none"
                        stroke={palette[cat.key]}
                        strokeWidth={active ? 30 : 26}
                        strokeDasharray={`${dash} ${circumference - dash}`}
                        strokeDashoffset={offset}
                        transform="rotate(-90 110 110)"
                        opacity={active ? 1 : 0.78}
                        style={{ cursor: 'pointer', transition: 'stroke-width 150ms ease, opacity 150ms ease' }}
                        onMouseEnter={() => setActiveSliceIdx(idx)}
                        onClick={() => setActiveSliceIdx(idx)}
                      />
                    );
                  })}
                </svg>
                <div className="dash-pie-center">
                  <strong className="num">{activeSlice.pct}%</strong>
                  <span>{activeSlice.name}</span>
                  <span className="num">{formatINR(activeSlice.amount)}</span>
                </div>
              </div>

              <div className="dash-pie-legend">
                {EXPENSE_CATEGORIES.map((cat, idx) => (
                  <button
                    key={cat.name}
                    type="button"
                    className={`dash-pie-chip ${activeSliceIdx === idx ? 'is-active' : ''}`}
                    onClick={() => setActiveSliceIdx(idx)}
                  >
                    <span className="dash-dot" style={{ background: palette[cat.key] }} />
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="dash-glass-card dash-activity-card" id="recent-activity" aria-labelledby="activity-heading">
            <div className="dash-card-head">
              <div className="dash-card-title">
                <h2 id="activity-heading">Recent Activity</h2>
              </div>
              <div className="dash-toolbar">
                <input
                  type="search"
                  className="dash-input"
                  placeholder="Search transactions..."
                  aria-label="Search recent transactions"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <select
                  className="dash-select"
                  aria-label="Filter by category"
                  value={filterCat}
                  onChange={(e) => setFilterCat(e.target.value)}
                >
                  <option value="All">Filter: All</option>
                  <option value="Income">Income</option>
                  {EXPENSE_CATEGORIES.map((c) => (
                    <option key={c.name} value={c.name}>{c.name}</option>
                  ))}
                </select>
                <select
                  className="dash-select"
                  aria-label="Sort transactions"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="newest">Sort by: Newest</option>
                  <option value="high">Sort by: Highest</option>
                  <option value="low">Sort by: Lowest</option>
                </select>
              </div>
            </div>

            <div className="dash-table-wrap">
              <table className="dash-table">
                <thead>
                  <tr>
                    <th scope="col">Date</th>
                    <th scope="col">Description</th>
                    <th scope="col">Category</th>
                    <th scope="col">Type</th>
                    <th scope="col">Amount</th>
                    <th scope="col">Counterparty</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleTransactions.length ? (
                    visibleTransactions.map((tx) => (
                      <tr key={tx.id}>
                        <td className="num">{tx.date}</td>
                        <td className="tx-desc">{tx.desc}</td>
                        <td>{tx.category}</td>
                        <td>{tx.type}</td>
                        <td className={`num ${tx.type === 'Credit' ? 'tx-amount credit' : ''}`}>
                          {tx.type === 'Credit' ? `+${formatINR(tx.amount)}` : formatINR(tx.amount)}
                        </td>
                        <td>{tx.party}</td>
                        <td>
                          <span className={`dash-status ${tx.status.toLowerCase()}`}>{tx.status}</span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7}>No matching transactions.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
