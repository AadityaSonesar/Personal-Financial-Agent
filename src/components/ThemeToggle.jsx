'use client';

import { useCallback, useEffect, useState } from 'react';
import { applySchemeMeta, isDarkScheme, storedScheme, subscribeTheme, toggleScheme } from '../utils/theme.js';

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    setIsDark(isDarkScheme());
    return subscribeTheme(() => {
      const stored = storedScheme();
      applySchemeMeta(stored ?? 'light dark');
      setIsDark(isDarkScheme());
    });
  }, []);

  const toggle = useCallback(() => {
    setIsDark(toggleScheme() === 'dark');
  }, []);

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      className="theme-toggle"
      onClick={toggle}
    >
      <span className="visually-hidden">Dark mode</span>
      <span className="theme-track" aria-hidden="true">
        <svg className="theme-icon sun" width="14" height="14" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="8" r="3" stroke="currentColor" strokeWidth="1.5" />
          <path d="M8 1.5v1.8M8 12.7v1.8M1.5 8h1.8M12.7 8h1.8M3.4 3.4l1.3 1.3M11.3 11.3l1.3 1.3M12.6 3.4l-1.3 1.3M4.7 11.3l-1.3 1.3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <svg className="theme-icon moon" width="14" height="14" viewBox="0 0 16 16" fill="none">
          <path d="M13.5 9.6A5.8 5.8 0 0 1 6.4 2.5a5.8 5.8 0 1 0 7.1 7.1Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
        <span className="theme-thumb" />
      </span>
    </button>
  );
}
