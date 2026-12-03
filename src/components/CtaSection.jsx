export default function CtaSection({ onGetStarted }) {
  return (
    <section className="section page-section" aria-labelledby="cta-title">
      <div className="container">
        <div className="cta-panel">
          <h2 id="cta-title">Stop guessing. Start deciding.</h2>
          <p>
            Let LedgerMind read your transactions, understand your habits and tell you what your
            budgets should be.
          </p>
          <button type="button" className="btn btn-primary" onClick={onGetStarted}>
            Get Started
          </button>
        </div>
      </div>
    </section>
  );
}
