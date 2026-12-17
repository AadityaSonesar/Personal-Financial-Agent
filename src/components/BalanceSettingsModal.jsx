'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

const paiseToInrString = (paise) =>
  paise != null && Number.isFinite(Number(paise)) ? String(Math.round(Number(paise) / 100)) : '';

export default function BalanceSettingsModal({ initialBalances, onSaved }) {
  const router = useRouter();
  const dialogRef = useRef(null);
  const titleId = useId();

  const [availableInr, setAvailableInr] = useState(() =>
    paiseToInrString(initialBalances?.availableBankBalancePaise),
  );
  const [ledgerInr, setLedgerInr] = useState(() =>
    paiseToInrString(initialBalances?.ledgerBalancePaise),
  );
  const [reserveInr, setReserveInr] = useState(() =>
    paiseToInrString(initialBalances?.protectedReservePaise),
  );
  const [incomeInr, setIncomeInr] = useState(() =>
    paiseToInrString(initialBalances?.monthlyIncomeEstimatePaise),
  );
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setAvailableInr(paiseToInrString(initialBalances?.availableBankBalancePaise));
    setLedgerInr(paiseToInrString(initialBalances?.ledgerBalancePaise));
    setReserveInr(paiseToInrString(initialBalances?.protectedReservePaise));
    setIncomeInr(paiseToInrString(initialBalances?.monthlyIncomeEstimatePaise));
  }, [initialBalances]);

  const isConfigured = Boolean(initialBalances?.balancesConfigured);

  const openModal = () => {
    setErrorMsg('');
    dialogRef.current?.showModal();
  };

  const toNumOrNull = (val) => {
    const s = String(val ?? '').trim();
    if (!s) return null;
    const n = Number(s);
    return Number.isFinite(n) && n >= 0 ? n : null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          availableCashInr: toNumOrNull(availableInr),
          ledgerBalanceInr: toNumOrNull(ledgerInr),
          protectedReserveInr: toNumOrNull(reserveInr),
          monthlyIncomeEstimateInr: toNumOrNull(incomeInr),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error || 'Failed to save balances.');
      }
      onSaved?.(json.balances);
      dialogRef.current?.close();
      router.refresh();
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to save balances.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <button type="button" className="btn" onClick={openModal}>
        {isConfigured ? 'Update Balance' : 'Set Balance'}
      </button>

      <dialog ref={dialogRef} closedby={saving ? 'none' : 'any'} aria-labelledby={titleId} className="dash-dialog">
        <div className="dash-dialog-head">
          <div>
            <h1 id={titleId} className="dash-dialog-title">Bank Balance &amp; Reserves</h1>
            <p className="dash-dialog-sub">
              Stored in Neon PostgreSQL for affordability checks &amp; month-end projections (never invented if blank).
            </p>
          </div>
          <form method="dialog">
            <button type="submit" className="dash-dialog-close" disabled={saving}>
              Close
            </button>
          </form>
        </div>

        <form className="chat-context-form" onSubmit={handleSubmit}>
          <div className="chat-context-fields">
            <label>
              <span>Available Bank Balance (₹)</span>
              <input
                type="number"
                min="0"
                step="1"
                className="dash-input num"
                placeholder="e.g. 150000"
                value={availableInr}
                onChange={(e) => setAvailableInr(e.target.value)}
              />
            </label>
            <label>
              <span>Protected Minimum Reserve (₹)</span>
              <input
                type="number"
                min="0"
                step="1"
                className="dash-input num"
                placeholder="e.g. 30000"
                value={reserveInr}
                onChange={(e) => setReserveInr(e.target.value)}
              />
            </label>
            <label>
              <span>Ledger Balance (₹, optional)</span>
              <input
                type="number"
                min="0"
                step="1"
                className="dash-input num"
                placeholder="Defaults to blank if unknown"
                value={ledgerInr}
                onChange={(e) => setLedgerInr(e.target.value)}
              />
            </label>
            <label>
              <span>Monthly Income Estimate (₹, optional)</span>
              <input
                type="number"
                min="0"
                step="1"
                className="dash-input num"
                placeholder="Optional override"
                value={incomeInr}
                onChange={(e) => setIncomeInr(e.target.value)}
              />
            </label>
          </div>

          {errorMsg && <p className="dash-dialog-alert is-error">{errorMsg}</p>}

          <div className="dash-dialog-foot">
            <button
              type="button"
              className="btn"
              disabled={saving}
              onClick={() => dialogRef.current?.close()}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Balances'}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
