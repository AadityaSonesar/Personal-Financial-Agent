import '../../styles/dashboard.css';

export default function InsightsLoading() {
  return (
    <div id="root">
      <div className="page-bg is-workspace" aria-hidden="true" />
      <main className="dash-shell">
        <div className="dash-overview-head">
          <div className="dash-skeleton" style={{ inlineSize: '230px', blockSize: '36px' }} />
          <div className="dash-skeleton" style={{ inlineSize: '300px', blockSize: '36px' }} />
        </div>
        <div className="dash-bento">
          <div className="dash-glass-card ai-hero-card">
            <div className="dash-skeleton" style={{ inlineSize: '70%', blockSize: '28px' }} />
            <div className="dash-skeleton" style={{ inlineSize: '45%', blockSize: '20px' }} />
          </div>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="dash-glass-card ai-kpi-card">
              <div className="dash-skeleton" style={{ inlineSize: '55%', blockSize: '16px' }} />
              <div className="dash-skeleton" style={{ inlineSize: '75%', blockSize: '28px' }} />
            </div>
          ))}
          <div className="dash-glass-card ai-budgets-card" style={{ minBlockSize: '260px' }}>
            <div className="dash-skeleton" style={{ inlineSize: '40%', blockSize: '22px' }} />
            <div className="dash-skeleton" style={{ inlineSize: '100%', blockSize: '180px' }} />
          </div>
          <div className="dash-glass-card ai-decisions-card" style={{ minBlockSize: '260px' }}>
            <div className="dash-skeleton" style={{ inlineSize: '45%', blockSize: '22px' }} />
            <div className="dash-skeleton" style={{ inlineSize: '100%', blockSize: '180px' }} />
          </div>
        </div>
      </main>
    </div>
  );
}
