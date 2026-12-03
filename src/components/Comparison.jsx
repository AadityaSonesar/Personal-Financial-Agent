import BeforeAfterChart from './BeforeAfterChart.jsx';

const ROWS = [
  {
    area: 'Tracking transactions',
    before: 'Scrolling through bank statements or typing expenses into notes and spreadsheets.',
    after: 'Transactions are fetched from your bank account automatically.',
  },
  {
    area: 'Understanding habits',
    before: 'A vague feeling that money disappears, with no clear view of why.',
    after: 'A clear breakdown of where your money goes and which patterns repeat.',
  },
  {
    area: 'Setting budgets',
    before: 'Round-number guesses that rarely match how you really spend.',
    after: 'Suggested budget amounts based on your own spending behavior.',
  },
  {
    area: 'Making decisions',
    before: 'Big money choices made on instinct or after the month has already gone wrong.',
    after: 'Plain-language guidance on which financial decisions to make next.',
  },
  {
    area: 'Time spent',
    before: 'Hours of manual tracking and reconciling every month.',
    after: 'A few minutes reviewing recommendations.',
  },
  {
    area: 'Financial confidence',
    before: 'Uncertainty about whether you are on track.',
    after: 'A clear picture of where you stand and what to do about it.',
  },
];

export default function Comparison() {
  return (
    <>
      <section className="section page-section comparison-stage" id="comparison" aria-labelledby="cmp-title">
        <div className="comparison-sticky">
          <div className="container">
            <h1 id="cmp-title" className="comparison-heading">Before &amp; After</h1>
            <BeforeAfterChart />
          </div>
        </div>
      </section>

      <section
        className="section page-section"
        id="comparison-table"
        aria-labelledby="comparison-table-caption"
      >
        <div className="container">
          <div role="region" aria-labelledby="comparison-table-caption" className="table-wrapper">
            <table>
              <caption id="comparison-table-caption">Managing money before and after LedgerMind</caption>
              <thead>
                <tr>
                  <th scope="col">Area</th>
                  <th scope="col">Before LedgerMind</th>
                  <th scope="col">After LedgerMind</th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map((row) => (
                  <tr key={row.area}>
                    <th scope="row">{row.area}</th>
                    <td className="before">{row.before}</td>
                    <td className="after">{row.after}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
