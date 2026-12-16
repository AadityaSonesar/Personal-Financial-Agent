import '../../styles/dashboard.css';

export default function DashboardLoading() {
  return (
    <div id="root">
      <div className="page-bg is-workspace" aria-hidden="true" />
      <main className="dash-shell">
        <div className="dash-overview-head">
          <div className="dash-skeleton" style={{ inlineSize: '180px', blockSize: '36px' }} />
          <div className="dash-skeleton" style={{ inlineSize: '280px', blockSize: '36px' }} />
        </div>
        <div className="dash-bento">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="dash-glass-card dash-kpi-card">
              <div className="dash-skeleton" style={{ inlineSize: '60%', blockSize: '16px' }} />
              <div className="dash-skeleton" style={{ inlineSize: '85%', blockSize: '28px' }} />
              <div className="dash-skeleton" style={{ inlineSize: '100%', blockSize: '56px' }} />
            </div>
          ))}
          <div className="dash-glass-card dash-growth-card">
            <div className="dash-skeleton" style={{ inlineSize: '45%', blockSize: '22px' }} />
            <div className="dash-skeleton" style={{ inlineSize: '100%', blockSize: '310px' }} />
          </div>
          <div className="dash-glass-card dash-pie-card">
            <div className="dash-skeleton" style={{ inlineSize: '55%', blockSize: '22px' }} />
            <div className="dash-skeleton" style={{ inlineSize: '260px', blockSize: '260px', borderRadius: '50%', marginInline: 'auto' }} />
          </div>
        </div>
      </main>
    </div>
  );
}
