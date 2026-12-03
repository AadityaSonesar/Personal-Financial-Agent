'use client';

import { useEffect, useRef, useState } from 'react';
import { isDarkScheme, subscribeTheme } from '../utils/theme.js';

const BEFORE = [4200, 2800, 5100, 1900, 3600, 2400];
const AFTER = [4200, 7400, 10800, 13500, 16200, 18900];

const W = 720;
const H = 280;
const PAD = { l: 64, r: 24, t: 20, b: 36 };
const MAX = 20000;
const TICKS = [0, 5000, 10000, 15000, 20000];

const x = (i) => PAD.l + (i * (W - PAD.l - PAD.r)) / (BEFORE.length - 1);
const y = (v) => PAD.t + (1 - v / MAX) * (H - PAD.t - PAD.b);
const line = (data) => data.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join(' ');

export default function BeforeAfterChart() {
  const plotRef = useRef(null);
  const [dark, setDark] = useState(true);

  useEffect(() => {
    setDark(isDarkScheme());
    return subscribeTheme(() => setDark(isDarkScheme()));
  }, []);

  const colors = dark
    ? { green: '#59d499', secondary: '#9c9c9d', grid: 'rgba(255, 255, 255, 0.08)', canvas: '#07080a' }
    : { green: '#157a4b', secondary: '#525860', grid: 'rgba(17, 19, 21, 0.09)', canvas: '#f7f8fa' };

  // Fallback for browsers without CSS scroll-driven animations.
  useEffect(() => {
    const plot = plotRef.current;
    if (!plot) return undefined;

    const supported = CSS.supports('(animation-timeline: view()) and (animation-range: entry)');
    const motionOk = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
    if (supported || !motionOk) return undefined;

    plot.classList.add('chart-plot-fb');
    const stage = document.getElementById('comparison');
    if (!stage) return undefined;

    const update = () => {
      const r = stage.getBoundingClientRect();
      const total = stage.offsetHeight - window.innerHeight;
      const progress = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1;
      plot.style.setProperty('--chart-clip-right', `${((1 - progress) * 100).toFixed(2)}%`);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <figure className="chart">
      <div className="chart-head">
        <figcaption id="chart-title" className="chart-title">
          Monthly net savings, before vs. after LedgerMind
        </figcaption>
      </div>

      <div className="chart-scroll" tabIndex={0} role="group" aria-labelledby="chart-title">
        <svg
          className="chart-svg"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-labelledby="chart-title chart-desc"
        >
          <desc id="chart-desc">
            Line chart over six months. Without LedgerMind, savings fluctuate between 1,900 and
            5,100 rupees. With LedgerMind, savings rise steadily from 4,200 to 18,900 rupees.
          </desc>

          {TICKS.map((t) => (
            <g key={t}>
              <line
                x1={PAD.l}
                x2={W - PAD.r}
                y1={y(t)}
                y2={y(t)}
                className="grid-line"
                stroke={colors.grid}
                strokeWidth="1"
              />
              <text
                x={PAD.l - 10}
                y={y(t) + 4}
                textAnchor="end"
                className="axis-text"
                fill={colors.secondary}
                fontSize="12"
                fontFamily="'JetBrains Mono', ui-monospace, monospace"
              >
                {t === 0 ? '₹0' : `₹${t / 1000}k`}
              </text>
            </g>
          ))}

          {BEFORE.map((_, i) => (
            <text
              key={i}
              x={x(i)}
              y={H - 12}
              textAnchor="middle"
              className="axis-text"
              fill={colors.secondary}
              fontSize="12"
              fontFamily="'JetBrains Mono', ui-monospace, monospace"
            >
              M{i + 1}
            </text>
          ))}

          <g ref={plotRef} className="chart-plot">
            <path
              d={`${line(AFTER)} L${x(AFTER.length - 1)} ${y(0)} L${x(0)} ${y(0)} Z`}
              className="area"
              fill={colors.green}
              fillOpacity="0.24"
              style={{
                WebkitMaskImage: 'linear-gradient(to bottom, #000, transparent)',
                maskImage: 'linear-gradient(to bottom, #000, transparent)',
              }}
            />

            <path
              d={line(BEFORE)}
              className="line before-line"
              fill="none"
              stroke={colors.secondary}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="6 6"
            />
            {BEFORE.map((v, i) => (
              <rect
                key={i}
                x={x(i) - 4}
                y={y(v) - 4}
                width="8"
                height="8"
                className="marker before-marker"
                fill={colors.canvas}
                stroke={colors.secondary}
                strokeWidth="2"
              />
            ))}

            <path
              d={line(AFTER)}
              className="line after-line"
              fill="none"
              stroke={colors.green}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {AFTER.map((v, i) => (
              <circle
                key={i}
                cx={x(i)}
                cy={y(v)}
                r="4.5"
                className="marker after-marker"
                fill={colors.canvas}
                stroke={colors.green}
                strokeWidth="2.5"
              />
            ))}
          </g>
        </svg>
      </div>

      <ul className="legend">
        <li>
          <svg width="28" height="10" aria-hidden="true">
            <line
              x1="0"
              x2="28"
              y1="5"
              y2="5"
              className="line before-line static"
              fill="none"
              stroke={colors.secondary}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="6 6"
            />
          </svg>
          Before LedgerMind (dashed, square markers)
        </li>
        <li>
          <svg width="28" height="10" aria-hidden="true">
            <line
              x1="0"
              x2="28"
              y1="5"
              y2="5"
              className="line after-line static"
              fill="none"
              stroke={colors.green}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
          After LedgerMind (solid, round markers)
        </li>
      </ul>
    </figure>
  );
}
