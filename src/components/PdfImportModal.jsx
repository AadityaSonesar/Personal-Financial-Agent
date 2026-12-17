'use client';

import { useCallback, useEffect, useId, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { extractAndMaskPdf } from '../lib/pdfMasker.js';

const formatINR = (paise) => `₹${Math.round(Math.abs(paise) / 100).toLocaleString('en-IN')}`;
const formatBytes = (bytes) => {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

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

export default function PdfImportModal({ onImported, onImportNotice }) {
  const router = useRouter();
  const dialogRef = useRef(null);
  const fileInputRef = useRef(null);
  const importingRef = useRef(false);
  const pendingAutoCloseRef = useRef(null);
  const titleId = useId();
  const fileInputId = useId();

  const [isRefreshing, startTransition] = useTransition();
  const [status, setStatus] = useState('idle'); // idle | parsing | ready | importing | syncing | error
  const [progress, setProgress] = useState({ percent: 0, label: '' });
  const [clickedImport, setClickedImport] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFileSize, setSelectedFileSize] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [parsed, setParsed] = useState(null);

  const isBusy =
    status === 'parsing' ||
    status === 'importing' ||
    status === 'syncing' ||
    clickedImport;

  const isBusyRef = useRef(isBusy);
  isBusyRef.current = isBusy;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    const handleCancel = (e) => {
      if (isBusyRef.current) {
        e.preventDefault();
      }
    };

    const handleClose = () => {
      dialog.returnValue = '';
    };

    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('close', handleClose);

    if ('closedBy' in HTMLDialogElement.prototype) {
      return () => {
        dialog.removeEventListener('cancel', handleCancel);
        dialog.removeEventListener('close', handleClose);
      };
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
      if (!isBusyRef.current && pressedOutside && isOutside(e)) dialog.close();
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);

    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  // Auto-close only after DB persistence AND frontend refresh/transition have both settled
  useEffect(() => {
    if (status !== 'syncing' || isRefreshing || !pendingAutoCloseRef.current) return;

    const result = pendingAutoCloseRef.current;
    pendingAutoCloseRef.current = null;
    importingRef.current = false;

    const balanceNote = result.closingBalanceUpdated
      ? ` · Updated bank balance to ${formatINR(result.closingBalancePaise)}`
      : '';
    const summary = `Imported ${result.importedCount} new · ${result.duplicateCount} duplicates skipped · ${result.ruleMatchedCount} matched by rules · ${result.llmClassifiedCount} classified by TransactionAgent${balanceNote}.`;
    setProgress({ percent: 100, label: 'Done!' });
    onImportNotice?.(summary);

    setParsed(null);
    setSelectedFileSize(0);
    setClickedImport(false);
    setStatus('idle');
    setErrorMsg('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    dialogRef.current?.close();
  }, [status, isRefreshing, onImportNotice]);

  const openModal = () => {
    setErrorMsg('');
    if (!isBusy) {
      setStatus(parsed ? 'ready' : 'idle');
    }
    dialogRef.current?.showModal();
  };

  const processFile = useCallback(async (file) => {
    if (!file || isBusyRef.current) return;
    if (file.type && file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setStatus('error');
      setErrorMsg('Please select a valid PDF bank statement.');
      return;
    }

    setStatus('parsing');
    setSelectedFileSize(file.size || 0);
    setProgress({ percent: 5, label: 'Reading PDF locally in browser...' });
    setErrorMsg('');
    setClickedImport(false);

    try {
      const result = await extractAndMaskPdf(file, {
        onProgress: (p) => {
          setProgress((prev) => ({
            percent: typeof p?.percent === 'number' ? p.percent : prev.percent,
            label: p?.message || prev.label,
          }));
        },
      });
      setParsed(result);
      setStatus('ready');
      setProgress({ percent: 100, label: '' });
    } catch (err) {
      console.warn('[PdfImportModal] PDF parse error:', err?.message || err);
      setStatus('error');
      setProgress({ percent: 0, label: '' });
      setErrorMsg('Could not read text from this PDF. Make sure it is a valid bank statement PDF.');
    }
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    if (!isBusy) setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (isBusy) return;
    const file = e.dataTransfer?.files?.[0];
    if (file) processFile(file);
  };

  const handleImport = async () => {
    if (!parsed || parsed.rows.length === 0 || importingRef.current || isBusy) {
      return;
    }

    importingRef.current = true;
    setClickedImport(true);
    setStatus('importing');
    setErrorMsg('');
    setProgress({ percent: 8, label: 'Uploading masked transactions...' });

    try {
      const res = await fetch('/api/transactions/import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/x-ndjson',
        },
        body: JSON.stringify({
          fileName: parsed.fileName,
          closingBalancePaise: parsed.closingBalancePaise ?? null,
          rows: parsed.rows,
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      let completeResult = null;

      if (contentType.includes('application/x-ndjson') && res.body) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed) continue;
            const evt = JSON.parse(trimmed);
            if (evt.type === 'progress') {
              setProgress({
                percent: Math.min(95, Math.max(8, Number(evt.percent) || 10)),
                label: evt.message || 'Classifying & saving transactions...',
              });
            } else if (evt.type === 'complete') {
              completeResult = evt;
            } else if (evt.type === 'error') {
              throw new Error(evt.error || 'Import request failed');
            }
          }
        }

        if (buffer.trim()) {
          const evt = JSON.parse(buffer.trim());
          if (evt.type === 'complete') completeResult = evt;
          else if (evt.type === 'error') throw new Error(evt.error || 'Import request failed');
        }
      } else {
        const json = await res.json();
        if (!res.ok || !json.ok) {
          throw new Error(json.error || 'Import request failed');
        }
        completeResult = json;
      }

      if (!completeResult || !completeResult.ok) {
        throw new Error('Import stream ended without completion confirmation.');
      }

      setProgress({ percent: 96, label: 'Updating dashboard view...' });
      if (onImported) {
        await onImported(completeResult);
      }

      pendingAutoCloseRef.current = completeResult;
      setStatus('syncing');
      startTransition(() => {
        router.refresh();
      });
    } catch (err) {
      importingRef.current = false;
      setClickedImport(false);
      setStatus('error');
      setProgress({ percent: 0, label: '' });
      setErrorMsg(err?.message || 'Failed to import transactions.');
    }
  };

  const activeRedactions = parsed
    ? REDACTION_LABELS.filter(([k]) => (parsed.redactionCounts?.[k] ?? 0) > 0)
    : [];

  const showProgress = status === 'parsing' || status === 'importing' || status === 'syncing';
  const dropzoneClass = [
    'dash-upload-box',
    isDragging ? 'is-dragging' : '',
    parsed ? 'is-selected' : '',
    isBusy ? 'is-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <button type="button" className="btn btn-primary" onClick={openModal}>
        Import PDF
      </button>

      <dialog
        ref={dialogRef}
        closedby={isBusy ? 'none' : 'any'}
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
            <button
              type="submit"
              className="dash-dialog-close"
              aria-label="Close import modal"
              disabled={isBusy}
            >
              Close
            </button>
          </form>
        </div>

        <label
          htmlFor={fileInputId}
          className={dropzoneClass}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <input
            ref={fileInputRef}
            id={fileInputId}
            className="dash-file-input-hidden"
            type="file"
            accept="application/pdf"
            onChange={handleFileChange}
            disabled={isBusy}
          />
          <span className="dash-upload-icon" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path
                d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7l-5-5Z"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path d="M14 2v5h5M12 18v-6M9.5 14.5 12 12l2.5 2.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span className="dash-upload-copy">
            <strong>
              {status === 'parsing'
                ? 'Scanning PDF in browser...'
                : parsed
                  ? parsed.fileName
                  : 'Drop your bank statement PDF here'}
            </strong>
            <span>
              {parsed
                ? `${parsed.pageCount} page${parsed.pageCount === 1 ? '' : 's'}${selectedFileSize ? ` · ${formatBytes(selectedFileSize)}` : ''} · ${parsed.rows.length} candidate transactions`
                : 'Private local extraction & automatic PII redaction'}
            </span>
          </span>
          <span className="dash-upload-cta">
            {parsed ? 'Change file' : 'Choose PDF'}
          </span>
        </label>

        {showProgress && (
          <div className="dash-progress-card" role="status" aria-live="polite">
            <div className="dash-progress-top">
              <span className="dash-progress-label">{progress.label || 'Working...'}</span>
              <span className="dash-progress-pct num">{Math.round(progress.percent)}%</span>
            </div>
            <div className="dash-progress-track" aria-hidden="true">
              <div
                className="dash-progress-fill"
                style={{ inlineSize: `${Math.max(4, Math.min(100, progress.percent))}%` }}
              />
            </div>
          </div>
        )}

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
              {parsed.closingBalancePaise != null && (
                <span className="dash-badge">
                  Closing balance: {formatINR(parsed.closingBalancePaise)}
                </span>
              )}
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

        <div className="dash-dialog-foot">
          <form method="dialog">
            <button type="submit" className="btn" disabled={isBusy}>
              Cancel
            </button>
          </form>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!parsed || parsed.rows.length === 0 || isBusy || clickedImport}
            onClick={handleImport}
          >
            {status === 'syncing'
              ? 'Updating view...'
              : status === 'importing' || clickedImport
                ? 'Classifying & Saving...'
                : 'Import & Classify'}
          </button>
        </div>
      </dialog>
    </>
  );
}
