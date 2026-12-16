'use client';

import { memo, useState } from 'react';
import LiquidGlass from './LiquidGlass.jsx';

const formatINR = (n) => `₹${Math.round(Math.abs(n)).toLocaleString('en-IN')}`;
const formatNet = (net) => `${net >= 0 ? '+' : '-'}${formatINR(net)}`;

const GrowthChart = memo(function GrowthChart({ growthSeries, palette }) {
  const [range, setRange] = useState('7d');
  const [activeBarIdx, setActiveBarIdx] = useState(4);
  const [hoveredBarIdx, setHoveredBarIdx] = useState(null);

  const growth = growthSeries[range] ??
    growthSeries['7d'] ?? { delta: '+0.0%', max: 1000, ticks: ['1k'], points: [] };
  const safeBarIdx = growth.points.length ? Math.min(activeBarIdx, growth.points.length - 1) : 0;
  const activePoint = growth.points[safeBarIdx] || { full: '—', income: 0, expense: 0 };
  const activePointNet = activePoint.income - activePoint.expense;

  return (
    <LiquidGlass
      as="section"
      className="dash-glass-card dash-growth-card"
      variant="regular"
      refractive={false}
      radius={18}
      id="growth"
      aria-labelledby="growth-heading"
    >
      <div className="dash-card-head">
        <div className="dash-card-title">
          <h2 id="growth-heading">Spending &amp; Income Growth</h2>
          <span className={`dash-delta num ${growth.delta.startsWith('-') ? 'neg' : 'pos'}`}>
            {growth.delta}
          </span>
        </div>
        <div className="dash-segmented" role="group" aria-label="Timeframe">
          {['7d', '1m', '3m'].map((key) => (
            <button
              key={key}
              type="button"
              className={`dash-seg-btn ${range === key ? 'is-active' : ''}`}
              onClick={() => {
                setRange(key);
                setActiveBarIdx(Math.min(4, (growthSeries[key]?.points?.length ?? 1) - 1));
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
              const incH = pt.income > 0 ? Math.max(8, Math.round((pt.income / growth.max) * 100)) : 4;
              const expH = pt.expense > 0 ? Math.max(8, Math.round((pt.expense / growth.max) * 100)) : 4;
              const peak = Math.max(incH, expH);
              const isHovered = hoveredBarIdx === idx;
              const edgeClass = idx === 0 ? 'is-left' : idx === growth.points.length - 1 ? 'is-right' : '';
              const net = pt.income - pt.expense;
              return (
                <button
                  key={`${range}-${pt.label}-${idx}`}
                  type="button"
                  className={`dash-bar-col ${safeBarIdx === idx ? 'is-active' : ''}`}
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
                      <span className="num">Net <em>{formatNet(net)}</em></span>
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
          <span className={`dash-delta num ${activePointNet >= 0 ? 'pos' : 'neg'}`}>
            Net {formatNet(activePointNet)}
          </span>
        </div>
      </div>
    </LiquidGlass>
  );
});

export default GrowthChart;
