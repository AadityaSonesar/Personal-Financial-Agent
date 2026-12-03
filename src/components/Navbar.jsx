'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { PANEL_RADIUS, useLiquidGlass } from '../hooks/useLiquidGlass.js';
import ThemeToggle from './ThemeToggle.jsx';

export const NAV_LINKS = [
  { href: '#how-it-works', label: 'How it works' },
  { href: '#capabilities', label: 'Capabilities' },
  { href: '#comparison', label: 'Before & after' },
];

export default function Navbar({ onGetStarted, links = NAV_LINKS, logoHref = '#top', action }) {
  const headerRef = useRef(null);
  const menuRef = useRef(null);
  const refreshedSectionsRef = useRef(new WeakSet());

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

  useLiquidGlass({
    getRoot: () => document.getElementById('root'),
    getElements: () => (headerRef.current ? [headerRef.current] : []),
    getRadius: () => Math.round(Math.min(1, window.scrollY / 360) * PANEL_RADIUS),
    pointerZone: (e) => e.clientY < 260,
    onReady: (inst, root, isStale) => {
      refreshedSectionsRef.current = new WeakSet();
      const origDraw = inst.capture.drawCachedElement.bind(inst.capture);
      inst.capture.drawCachedElement = (el, ctx, x, y, w, h) => {
        const sticky = el.querySelector(':scope > .comparison-sticky');
        if (sticky) {
          const dy = Math.round(
            (sticky.getBoundingClientRect().top - el.getBoundingClientRect().top) * inst.capture.dpr,
          );
          return origDraw(el, ctx, x, y + dy, w, h);
        }
        return origDraw(el, ctx, x, y, w, h);
      };
      let hoverTimer = 0;
      const recapture = (sec) => {
        if (!sec || isStale()) return;
        inst.capture?.captureElement(sec, true);
      };
      const onPointerHover = (e) => {
        const btn = e.target?.closest?.('.page-section .btn');
        if (!btn || (e.relatedTarget && btn.contains(e.relatedTarget))) return;
        const sec = btn.closest('.page-section');
        clearTimeout(hoverTimer);
        hoverTimer = window.setTimeout(() => recapture(sec), 200);
      };
      const onTransitionEnd = (e) => {
        if (e.propertyName !== 'background-color') return;
        const sec = e.target?.closest?.('.page-section .btn')?.closest?.('.page-section');
        if (!sec) return;
        clearTimeout(hoverTimer);
        recapture(sec);
      };
      root.addEventListener('pointerover', onPointerHover);
      root.addEventListener('pointerout', onPointerHover);
      root.addEventListener('transitionend', onTransitionEnd);
      const heroTimer = window.setTimeout(() => recapture(document.getElementById('top')), 600);
      return () => {
        clearTimeout(heroTimer);
        clearTimeout(hoverTimer);
        root.removeEventListener('pointerover', onPointerHover);
        root.removeEventListener('pointerout', onPointerHover);
        root.removeEventListener('transitionend', onTransitionEnd);
      };
    },
    onScroll: (inst, root) => {
      headerRef.current?.classList.toggle('is-scrolled', window.scrollY > 140);
      if (!inst) return;
      for (const section of root.children) {
        if (!section.classList?.contains('page-section') || section.id === 'top' || refreshedSectionsRef.current.has(section)) {
          continue;
        }
        const rect = section.getBoundingClientRect();
        if (section.querySelector(':scope > .comparison-sticky')) {
          if (rect.bottom <= window.innerHeight + 160 && rect.bottom > 0) {
            refreshedSectionsRef.current.add(section);
            inst.capture?.captureElement(section, true);
          }
        } else if (rect.top <= window.innerHeight * 0.35 && rect.bottom > 0) {
          const container = section.querySelector(':scope > .container');
          const cs = container ? getComputedStyle(container) : null;
          if (!cs || (cs.transform === 'none' && cs.opacity === '1')) {
            refreshedSectionsRef.current.add(section);
            inst.capture?.captureElement(section, true);
          }
        }
      }
      inst.markChanged();
    },
  });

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
    <header className="site-header" ref={headerRef}>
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
          {links.map((link) => (
            <li key={link.href}>
              <a href={link.href} onClick={closeMenu}>
                {link.label}
              </a>
            </li>
          ))}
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
    </header>
  );
}
