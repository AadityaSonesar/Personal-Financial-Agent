const STEPS = [
  {
    n: '01 / Fetch',
    title: 'Connect your bank account',
    body: 'LedgerMind fetches your transactions automatically, so every purchase, bill and transfer is captured without manual entry.',
  },
  {
    n: '02 / Analyze',
    title: 'Understand your spending habits',
    body: 'The agent groups your transactions, spots recurring costs and patterns, and shows where your money really goes each month.',
  },
  {
    n: '03 / Decide',
    title: 'Get budgets and clear next steps',
    body: 'You receive suggested budget amounts based on your own behavior, plus plain-language guidance on the financial decisions worth making.',
  },
];

export default function HowItWorks() {
  return (
    <section className="section page-section" id="how-it-works" aria-labelledby="how-title">
      <div className="container">
        <div className="section-head">
          <h2 id="how-title">From raw transactions to confident decisions.</h2>
          <p>Three steps turn the data your bank already has into advice you can act on.</p>
        </div>
        <ol className="card-grid three">
          {STEPS.map((step) => (
            <li key={step.n} className="card">
              <p className="eyebrow">{step.n}</p>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
