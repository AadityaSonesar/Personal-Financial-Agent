import '../../styles/dashboard.css';

export default function AssistantLoading() {
  return (
    <div id="root">
      <div className="page-bg is-workspace" aria-hidden="true" />
      <main className="dash-shell">
        <div className="dash-overview-head">
          <div className="dash-skeleton" style={{ inlineSize: '260px', blockSize: '36px' }} />
          <div className="dash-skeleton" style={{ inlineSize: '240px', blockSize: '36px' }} />
        </div>
        <div className="chat-layout">
          <div className="dash-glass-card chat-sidebar">
            <div className="dash-skeleton" style={{ inlineSize: '100%', blockSize: '420px' }} />
          </div>
          <div className="dash-glass-card chat-main">
            <div className="dash-skeleton" style={{ inlineSize: '100%', blockSize: '480px' }} />
          </div>
        </div>
      </main>
    </div>
  );
}
