export default function Hero({ onGetStarted }) {
  return (
    <section id="top" className="hero page-section" aria-labelledby="hero-title">
      <div className="container">
        <div className="hero-copy">
          <h1 id="hero-title">Know what to spend, save, and decide next.</h1>
          <p className="lead">
            LedgerMind securely fetches your bank transactions, learns how you actually spend,
            and tells you how much each budget should be and which financial decisions to make
            next. No spreadsheets, no guesswork.
          </p>
          <div className="hero-actions">
            <button type="button" className="btn btn-primary" onClick={onGetStarted}>
              Get Started
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
