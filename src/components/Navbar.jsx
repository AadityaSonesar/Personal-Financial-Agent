'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import LiquidGlass from './LiquidGlass.jsx';
import ThemeToggle from './ThemeToggle.jsx';

export const NAV_LINKS = [
  { href: '#how-it-works', label: 'How it works' },
  { href: '#capabilities', label: 'Capabilities' },
  { href: '#comparison', label: 'Before & after' },
];

export default function Navbar({ onGetStarted, links = NAV_LINKS, logoHref = '#top', action }) {
  const headerRef = useRef(null);
  const menuRef = useRef(null);
  const pathname = usePathname();

  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return undefined;

    const mq = window.matchMedia('(min-width: 768px)');
    const sync = () => {
      if (mq.matches) {
        if (menu.matches(':popover-open')) menu.hidePopover();
        menu.removeAttribute('popover');
      } else {
        menu.setAttribute('popover', 'auto');
      }
    };

    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const updateScrolled = () => {
      headerRef.current?.classList.toggle('is-scrolled', window.scrollY > 140);
    };
    updateScrolled();
    window.addEventListener('scroll', updateScrolled, { passive: true });
    return () => window.removeEventListener('scroll', updateScrolled);
  }, []);

  const closeMenu = () => {
    const menu = menuRef.current;
    if (menu && menu.matches(':popover-open')) menu.hidePopover();
  };

  const logoContent = (
    <>
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="1" y="1" width="18" height="18" rx="5" stroke="var(--color-accent-red)" strokeWidth="1.5" />
        <path d="M5 13l3-4 3 2 4-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      LedgerMind
    </>
  );

  return (
    <LiquidGlass
      as="header"
      ref={headerRef}
      className="site-header"
      variant="clear"
      refractive
      interactive
      radius={24}
      bezelWidth={22}
      blur={0.9}
      saturation={1.35}
      refractionScale={56}
      dispersion={0.06}
    >
      {logoHref.startsWith('/') ? (
        <Link className="site-logo" href={logoHref}>{logoContent}</Link>
      ) : (
        <a className="site-logo" href={logoHref}>{logoContent}</a>
      )}

      <nav className="site-nav" aria-label="Primary">
        <button
          className="menu-button"
          type="button"
          popoverTarget="site-menu"
          popoverTargetAction="toggle"
          aria-controls="site-menu"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M2 4h12M2 8h12M2 12h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <span>Menu</span>
        </button>

        <ul id="site-menu" className="site-menu" ref={menuRef}>
          {links.map((link) => {
            const isRoute = link.href.startsWith('/');
            const isActive = isRoute && pathname === link.href;
            return (
              <li key={link.href}>
                {isRoute ? (
                  <Link
                    href={link.href}
                    className={isActive ? 'is-active' : undefined}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={closeMenu}
                  >
                    {link.label}
                  </Link>
                ) : (
                  <a href={link.href} onClick={closeMenu}>
                    {link.label}
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="header-actions">
        <ThemeToggle />
        {action ?? (
          <button type="button" className="btn btn-primary" onClick={onGetStarted}>
            Get Started
          </button>
        )}
      </div>
    </LiquidGlass>
  );
}
