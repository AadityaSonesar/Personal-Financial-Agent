'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

const GetStartedDialog = forwardRef(function GetStartedDialog(_props, ref) {
  const dialogRef = useRef(null);
  useImperativeHandle(ref, () => dialogRef.current);

  // Light-dismiss fallback where <dialog closedby> is unsupported (e.g. Safari).
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return undefined;

    const outside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    const down = (e) => { pressedOutside = outside(e); };
    const up = (e) => { if (pressedOutside && outside(e)) dialog.close(); };
    dialog.addEventListener('pointerdown', down);
    dialog.addEventListener('pointerup', up);
    return () => {
      dialog.removeEventListener('pointerdown', down);
      dialog.removeEventListener('pointerup', up);
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="dialog"
      aria-labelledby="gs-title"
      {...{ closedby: 'any' }}
    >
      <h1 id="gs-title">LedgerMind is coming soon</h1>
      <p>
        We are still building LedgerMind, so sign-up and bank connection are not available yet.
        This is how getting started is planned to work:
      </p>
      <ol>
        <li>Connect your bank account with read-only access.</li>
        <li>LedgerMind analyzes your spending habits.</li>
        <li>Receive suggested budgets and financial decision guidance.</li>
      </ol>
      <form method="dialog">
        <button type="submit" className="btn btn-primary" autoFocus>
          Got it
        </button>
      </form>
    </dialog>
  );
});

export default GetStartedDialog;
