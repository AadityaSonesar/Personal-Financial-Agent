'use client';

import { useEffect } from 'react';

// Fallback for browsers without scroll-driven animations: toggle visibility on scroll.
export default function useScrollReveal() {
  useEffect(() => {
    const supported = CSS.supports('(animation-timeline: view()) and (animation-range: entry)');
    const motionOk = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
    if (supported || !motionOk || !('IntersectionObserver' in window)) return undefined;

    const els = document.querySelectorAll('.section.page-section > .container, .comparison-sticky > .container');
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.classList.toggle('reveal-in', entry.isIntersecting);
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.05 },
    );
    els.forEach((el) => {
      el.classList.add('reveal-fb');
      io.observe(el);
    });
    return () => io.disconnect();
  }, []);
}
