'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { extractAndMaskPdf } from '../lib/pdfMasker.js';

const formatINR = (paise) => `₹${Math.round(Math.abs(paise) / 100).toLocaleString('en-IN')}`;

const REDACTION_LABELS = [
  ['account', 'account #s'],
  ['ifsc', 'IFSC'],
  ['upi', 'UPI IDs'],
  ['pan', 'PAN'],
  ['card', 'cards'],
  ['phone', 'phones'],
  ['email', 'emails'],
  ['header', 'headers'],
];

export default function PdfImportModal() {
  const router = useRouter();
  const dialogRef = useRef(null);
  const importingRef = useRef(false);
  const titleId = useId();

  const [status, setStatus] = useState('idle'); // idle | parsing | ready | importing | done | error
  const [parseProgress, setParseProgress] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [parsed, setParsed] = useState(null);
  const [importResult, setImportResult] = useState(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    const handleClose = () => {
      dialog.returnValue = '';
    };
    dialog.addEventListener('close', handleClose);

    if ('closedBy' in HTMLDialogElement.prototype) {
      return () => dialog.removeEventListener('close', handleClose);
    }

    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    let pressedOutside = false;
    const onPointerDown = (e) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e) => {
      if (pressedOutside && isOutside(e)) dialog.close();
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const openModal = () => {
    setErrorMsg('');
    dialogRef.current?.showModal();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setStatus('parsing');
    setParseProgress('Reading PDF locally in browser...');
    setErrorMsg('');
    setImportResult(null);

    try {
      const result = await extractAndMaskPdf(file, {
        onProgress: (p) => {
          if (p?.message) setParseProgress(p.message);
        },
      });
      setParsed(result);
      setStatus('ready');
    } catch (err) {
      console.warn('[PdfImportModal] PDF parse error:', err?.message || err);
      setStatus('error');
      setErrorMsg('Could not read text from this PDF. Make sure it is a valid bank statement PDF.');
    } finally {
      setParseProgress('');
    }
  };

  const handleImport = async () => {
    if (!parsed || parsed.rows.length === 0 || importingRef.current || status === 'importing' || status === 'done') {
      return;
    }

    importingRef.current = true;
    setStatus('importing');
    setErrorMsg('');

    try {
      const res = await fetch('/api/transactions/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: parsed.fileName,
          rows: parsed.rows,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error || 'Import request failed');
      }
      setImportResult(json);
      setStatus('done');
      router.refresh();
    } catch (err) {
      setStatus('error');
      setErrorMsg(err?.message || 'Failed to import transactions.');
    } finally {
      importingRef.current = false;
    }
  };

  const activeRedactions = parsed
    ? REDACTION_LABELS.filter(([k]) => (parsed.redactionCounts?.[k] ?? 0) > 0)
    : [];

  return (
    <>
      <button type="button" className="btn btn-primary" onClick={openModal}>
        Import PDF
      </button>

      <dialog
        ref={dialogRef}
        closedby="any"
        aria-labelledby={titleId}
        className="dash-dialog"
      >
        <div className="dash-dialog-head">
          <div>
            <h1 id={titleId} className="dash-dialog-title">Import Bank Statement (PDF)</h1>
            <p className="dash-dialog-sub">
              Parsed &amp; masked locally in your browser before anything is uploaded.
            </p>
          </div>
          <form method="dialog">
            <button type="submit" className="dash-dialog-close" aria-label="Close import modal">
              Close
            </button>
          </form>
        </div>

        <label className="dash-upload-box">
          <input
            type="file"
            accept="application/pdf"
            onChange={handleFileChange}
            disabled={status === 'parsing' || status === 'importing'}
          />
          <span>
            {status === 'parsing'
              ? parseProgress || 'Reading & masking PDF locally...'
              : parsed
                ? `Selected: ${parsed.fileName} (${parsed.pageCount} page${parsed.pageCount === 1 ? '' : 's'})`
                : 'Choose a bank statement PDF (optional — AA sync comes later)'}
          </span>
        </label>

        {errorMsg && <p className="dash-dialog-alert is-error">{errorMsg}</p>}

        {parsed && (
          <div className="dash-dialog-body">
            <div className="dash-redaction-bar">
              {parsed.extractionMode === 'ocr' && (
                <span className="dash-badge">Local OCR</span>
              )}
              <span className="dash-badge">
                {parsed.totalRedactions} PII item{parsed.totalRedactions === 1 ? '' : 's'} masked in browser
              </span>
              <span className="dash-badge">
                {parsed.rows.length} candidate transaction{parsed.rows.length === 1 ? '' : 's'}
              </span>
              {activeRedactions.map(([key, label]) => (
                <span key={key} className="dash-badge">
                  {parsed.redactionCounts[key]} {label}
                </span>
              ))}
            </div>

            {parsed.rows.length > 0 ? (
              <>
                <div className="dash-dialog-table-wrap">
                  <table className="dash-table">
                    <thead>
                      <tr>
                        <th scope="col">Date</th>
                        <th scope="col">Masked Narration</th>
                        <th scope="col">Type</th>
                        <th scope="col">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {parsed.rows.slice(0, 50).map((row, idx) => (
                        <tr key={`${row.date}-${idx}`}>
                          <td className="num">{row.date}</td>
                          <td className="tx-desc">{row.narration}</td>
                          <td>{row.type === 'credit' ? 'Credit' : 'Debit'}</td>
                          <td className={`num ${row.type === 'credit' ? 'tx-amount credit' : ''}`}>
                            {row.type === 'credit' ? `+${formatINR(row.amountPaise)}` : formatINR(row.amountPaise)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {parsed.rows.length > 50 && (
                  <p className="dash-dialog-sub">
                    Showing first 50 of {parsed.rows.length} candidate transactions (all {parsed.rows.length} will be imported).
                  </p>
                )}
              </>
            ) : (
              <p className="dash-dialog-alert">
                No transaction lines matched standard date + amount patterns in this PDF.
              </p>
            )}
          </div>
        )}

        {importResult && (
          <p className="dash-dialog-alert is-success">
            Imported {importResult.importedCount} new · {importResult.duplicateCount} duplicates skipped ·{' '}
            {importResult.ruleMatchedCount} matched by rules · {importResult.llmClassifiedCount} classified by TransactionAgent.
          </p>
        )}

        <div className="dash-dialog-foot">
          <form method="dialog">
            <button type="submit" className="btn">Cancel</button>
          </form>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!parsed || parsed.rows.length === 0 || status === 'importing' || status === 'parsing' || status === 'done'}
            onClick={handleImport}
          >
            {status === 'importing' ? 'Classifying & Saving...' : status === 'done' ? 'Imported' : 'Import & Classify'}
          </button>
        </div>
      </dialog>
    </>
  );
}
