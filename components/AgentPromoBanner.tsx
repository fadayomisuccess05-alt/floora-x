'use client';

import { useState, useEffect } from 'react';

export function AgentPromoBanner() {
  const [visible, setVisible] = useState(true);
  const [isFullyLoaded, setIsFullyLoaded] = useState(false);

  // Mark as fully loaded after initial render for smooth entrance
  useEffect(() => {
    const timer = setTimeout(() => setIsFullyLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`fixed top-0 left-0 right-0 z-50 overflow-hidden bg-gradient-to-r from-teal via-teal to-teal/90 px-4 py-3 shadow-lg transition-all duration-500 ${
        isFullyLoaded ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'
      }`}
    >
      <div className="max-w-6xl mx-auto flex items-center justify-center gap-4 overflow-x-auto whitespace-nowrap">
        <span className="inline-flex items-center gap-2 text-sm">
          🎉 SPECIAL OFFER!
        </span>
        <span className="inline-flex items-center gap-2 text-sm">
          The FIRST 50 AGENTS to register on Floora-X receive{' '}
          <span className="font-bold">3 MONTHS FREE PREMIUM SUBSCRIPTION!</span>
        </span>
        <button
          onClick={() => setVisible(false)}
          className="ml-2 rounded-full p-1 text-white/80 hover:bg-white/20 transition"
          aria-label="Close"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
    </div>
  );
}
