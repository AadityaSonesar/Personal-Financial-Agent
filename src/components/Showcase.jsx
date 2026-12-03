'use client';

import { useRef } from 'react';
import { useGlassCards } from '../hooks/useLiquidGlass.js';

export default function Showcase() {
  const gridRef = useRef(null);

  useGlassCards(gridRef, ':scope > .mini-panel');

  return (
    <section className="section page-section" id="preview" aria-labelledby="preview-title">
      <div className="container">
        <div className="showcase-wrap">
          <div className="showcase">
            <div className="showcase-top">
              <h2 id="preview-title" className="showcase-title">Your month at a glance</h2>
            </div>

            <div className="showcase-grid" ref={gridRef}>
              <section className="mini-panel" aria-labelledby="sc-tx">
                <h3 id="sc-tx">Synced transactions</h3>
                <ul className="rows">
                  <li className="row"><span>Groceries</span><span className="amount num">₹2,480</span></li>
                  <li className="row"><span>Food delivery</span><span className="amount num">₹1,150</span></li>
                  <li className="row"><span>Transport</span><span className="amount num">₹620</span></li>
                  <li className="row"><span>Subscriptions</span><span className="amount num">₹899</span></li>
                </ul>
              </section>

              <section className="mini-panel" aria-labelledby="sc-budget">
                <h3 id="sc-budget">Recommended budgets</h3>
                <ul className="rows">
                  <li className="row"><span>Groceries</span><span className="amount num">₹9,000</span></li>
                  <li className="row"><span>Food delivery</span><span className="amount num">₹3,000</span></li>
                  <li className="row"><span>Transport</span><span className="amount num">₹2,500</span></li>
                </ul>
                <p className="status ok">On track: Groceries</p>
                <p className="status watch">Watch: Food delivery</p>
              </section>

              <section className="mini-panel" aria-labelledby="sc-decision">
                <h3 id="sc-decision">Suggested decision</h3>
                <div className="decision">
                  <strong>Move surplus into savings</strong>
                  <p>
                    Your fixed costs are stable. Setting aside a fixed amount right after
                    payday keeps your goals funded before discretionary spending begins.
                  </p>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
