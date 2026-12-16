import '../../styles/dashboard.css';

export default function TransactionsLoading() {
  return (
    <div id="root">
      <div className="page-bg is-workspace" aria-hidden="true" />
      <main className="dash-shell">
        <div className="dash-overview-head">
          <div className="dash-skeleton" style={{ inlineSize: '190px', blockSize: '36px' }} />
          <div className="dash-skeleton" style={{ inlineSize: '280px', blockSize: '36px' }} />
        </div>
        <div className="dash-bento">
          <div className="dash-glass-card dash-activity-card">
            <div className="dash-skeleton" style={{ inlineSize: '100%', blockSize: '42px' }} />
            <div className="dash-skeleton" style={{ inlineSize: '100%', blockSize: '420px' }} />
          </div>
        </div>
      </main>
    </div>
  );
}
