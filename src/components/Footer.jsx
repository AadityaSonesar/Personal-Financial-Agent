import { NAV_LINKS } from './Navbar.jsx';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <strong>LedgerMind</strong>
          <p>
            LedgerMind is in early development. This page describes the planned product; the
            figures shown in the example are illustrative.
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="footer-links">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
