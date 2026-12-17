'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import FluidCursor from './FluidCursor.jsx';
import Navbar from './Navbar.jsx';
import Hero from './Hero.jsx';
import Showcase from './Showcase.jsx';
import HowItWorks from './HowItWorks.jsx';
import Capabilities from './Capabilities.jsx';
import Comparison from './Comparison.jsx';
import CtaSection from './CtaSection.jsx';
import Footer from './Footer.jsx';
import useScrollReveal from '../hooks/useScrollReveal.js';

export default function LandingPage({ isAuthenticated = false }) {
  const router = useRouter();
  useScrollReveal();
  const openGetStarted = () => router.push(isAuthenticated ? '/dashboard' : '/login');

  useEffect(() => {
    if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
      import('@oddbird/popover-polyfill');
    }
  }, []);

  return (
    <div id="root">
      <div className="page-bg" aria-hidden="true" />
      <FluidCursor />
      <Navbar onGetStarted={openGetStarted} />
      <Hero onGetStarted={openGetStarted} />
      <Showcase />
      <HowItWorks />
      <Capabilities />
      <Comparison />
      <CtaSection onGetStarted={openGetStarted} />
      <Footer />
    </div>
  );
}
