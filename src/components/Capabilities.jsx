const ITEMS = [
  {
    title: 'Spending habit analysis',
    body: 'See which categories grow, which costs repeat, and which habits quietly drain your balance, based on your real transaction history.',
  },
  {
    title: 'Adaptive budget sizing',
    body: 'Budgets are suggested from how you actually spend and earn, not from generic percentages, and they can adjust as your habits change.',
  },
  {
    title: 'Decision guidance',
    body: 'Get clear recommendations on what to cut, what to save and what to prioritize, each explained so you understand the reasoning.',
  },
  {
    title: 'No manual bookkeeping',
    body: 'Transactions arrive straight from your bank. You spend less time recording numbers and more time acting on what they mean.',
  },
];

export default function Capabilities() {
  return (
    <section className="section page-section" id="capabilities" aria-labelledby="cap-title">
      <div className="container">
        <div className="section-head">
          <h2 id="cap-title">An agent that does the financial thinking with you.</h2>
          <p>Everything is built around one outcome: knowing what to do with your money.</p>
        </div>
        <ul className="card-grid two">
          {ITEMS.map((item) => (
            <li key={item.title} className="card">
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
