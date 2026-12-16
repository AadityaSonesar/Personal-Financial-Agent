'use client';

import { memo, useState } from 'react';
import LiquidGlass from './LiquidGlass.jsx';

const formatINR = (n) => `₹${Math.round(Math.abs(n)).toLocaleString('en-IN')}`;

const ExpenseBreakdownChart = memo(function ExpenseBreakdownChart({ expenseCategories, palette }) {
  const [activeSliceIdx, setActiveSliceIdx] = useState(0);

  const safeSliceIdx = expenseCategories.length
    ? Math.min(activeSliceIdx, expenseCategories.length - 1)
    : 0;
  const activeSlice = expenseCategories[safeSliceIdx] || { name: 'No expenses', pct: 0, amount: 0 };

  const radius = 82;
  const circumference = 2 * Math.PI * radius;
  let runningOffset = 0;

  return (
    <LiquidGlass
      as="section"
      className="dash-glass-card dash-pie-card"
      variant="regular"
      refractive={false}
      radius={18}
      aria-labelledby="pie-heading"
    >
      <div className="dash-card-head">
        <div className="dash-card-title">
          <h2 id="pie-heading">Expense Breakdown</h2>
        </div>
        <span className="dash-delta pos num">{activeSlice.pct}%</span>
      </div>

      <div className="dash-pie-stage">
        <div className="dash-pie-wrap">
          <svg
            className="dash-pie-svg"
            viewBox="0 0 220 220"
            width="260"
            height="260"
            role="img"
            aria-label="Expense categories"
          >
            {expenseCategories.map((cat, idx) => {
              const startPct = runningOffset;
              runningOffset += cat.pct;
              const dash = (cat.pct / 100) * circumference;
              const offset = -((startPct / 100) * circumference);
              const active = safeSliceIdx === idx;
              return (
                <circle
                  key={cat.name}
                  cx="110"
                  cy="110"
                  r={radius}
                  fill="none"
                  stroke={palette[cat.key] ?? palette.muted}
                  strokeWidth={active ? 30 : 26}
                  strokeDasharray={`${dash} ${Math.max(0, circumference - dash)}`}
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
          {expenseCategories.map((cat, idx) => (
            <button
              key={cat.name}
              type="button"
              className={`dash-pie-chip ${safeSliceIdx === idx ? 'is-active' : ''}`}
              onClick={() => setActiveSliceIdx(idx)}
            >
              <span className="dash-dot" style={{ background: palette[cat.key] ?? palette.muted }} />
              {cat.name}
            </button>
          ))}
        </div>
      </div>
    </LiquidGlass>
  );
});

export default ExpenseBreakdownChart;
