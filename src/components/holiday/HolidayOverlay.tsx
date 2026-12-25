'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Sparkles, X, ArrowRight } from 'lucide-react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

// Automatically expires after New Year week (Jan 3, 2027 00:00 IST)
export const HOLIDAY_CAMPAIGN_END_MS = Date.parse('2027-01-03T00:00:00+05:30');

interface SnowflakeSpec {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
}

const SNOWFLAKES: SnowflakeSpec[] = Array.from({ length: 24 }, (_, idx) => ({
  id: idx,
  left: `${((idx * 41 + 7) % 96) + 2}%`,
  size: 3 + (idx % 4),
  duration: `${9 + (idx % 7) * 1.8}s`,
  delay: `${-((idx * 1.3) % 10)}s`,
  opacity: 0.22 + (idx % 4) * 0.08,
}));

export function HolidayOverlay() {
  const reducedMotion = useReducedMotion();
  const [active, setActive] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (Date.now() > HOLIDAY_CAMPAIGN_END_MS) {
      setActive(false);
      return;
    }
    setActive(true);
    try {
      if (sessionStorage.getItem('codia-holiday-dismissed') === '1') {
        setDismissed(true);
      }
    } catch (_) {}
  }, []);

  if (!active) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem('codia-holiday-dismissed', '1');
    } catch (_) {}
  };

  return (
    <>
      {/* Gentle 2D Snowfall Accent (Respects reduced-motion, non-interactive) */}
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-30 overflow-hidden select-none"
        >
          {SNOWFLAKES.map((flake) => (
            <span
              key={flake.id}
              className="codia-snowflake absolute -top-4 rounded-full bg-[#968BFF] dark:bg-[#E2E8F0]"
              style={{
                left: flake.left,
                width: `${flake.size}px`,
                height: `${flake.size}px`,
                opacity: flake.opacity,
                animationDuration: flake.duration,
                animationDelay: flake.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Subtle Bottom-Right Holiday Greeting Card */}
      {!dismissed && (
        <aside
          aria-label="Christmas and New Year 2027 Promotion"
          className="fixed bottom-4 right-4 z-40 max-w-xs w-[calc(100vw-2rem)] sm:w-80 rounded-2xl border border-amber-400/35 bg-[#141727]/95 text-[#FEFEFF] p-3.5 shadow-[0_16px_45px_-10px_rgba(0,0,0,0.45)] backdrop-blur-xl transition-all"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/25 via-amber-400/20 to-[#968BFF]/25 border border-amber-300/35 text-sm">
                🎄
              </span>
              <div>
                <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  <span>Holiday · New Year 2027</span>
                </div>
                <p className="text-xs font-semibold text-[#FEFEFF] mt-0.5">
                  Start 2027 Prep with 5 Free Qs
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Dismiss holiday notice"
              className="p-1 rounded-lg text-[#A5A9C5] hover:text-[#FEFEFF] hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-2 pt-2 border-t border-[#968BFF]/15">
            <span className="text-[11px] font-mono text-[#A5A9C5]">
              No card needed · Live till Jan 1
            </span>
            <Link
              href="/download"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#968BFF] to-[#5F84FF] text-white text-[11px] font-mono font-semibold hover:brightness-110 transition-all shrink-0"
            >
              <span>Try Free</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </aside>
      )}
    </>
  );
}
