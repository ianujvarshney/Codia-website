'use client';

import React, { useEffect, useState } from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { HOLIDAY_CAMPAIGN_END_MS } from './HolidayOverlay';

const NEW_YEAR_TARGET_MS = Date.parse('2027-01-01T23:59:59+05:30');

interface HolidayHeroBannerProps {
  onOpenDownload?: () => void;
}

function getTimeLeft(nowMs: number) {
  const diff = Math.max(0, NEW_YEAR_TARGET_MS - nowMs);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  return { days, hours, mins };
}

export function HolidayHeroBanner({ onOpenDownload }: HolidayHeroBannerProps) {
  const [visible, setVisible] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ days: 7, hours: 0, mins: 0 });

  useEffect(() => {
    const now = Date.now();
    if (now > HOLIDAY_CAMPAIGN_END_MS) {
      setVisible(false);
      return;
    }
    setVisible(true);
    setTimeLeft(getTimeLeft(now));

    const timer = setInterval(() => {
      const current = Date.now();
      if (current > HOLIDAY_CAMPAIGN_END_MS) {
        setVisible(false);
        clearInterval(timer);
        return;
      }
      setTimeLeft(getTimeLeft(current));
    }, 30_000);

    return () => clearInterval(timer);
  }, []);

  if (!visible) return null;

  return (
    <div className="mb-4 inline-flex flex-wrap items-center justify-center gap-2 sm:gap-3 px-4 py-2 rounded-2xl border border-amber-500/40 dark:border-amber-400/35 bg-gradient-to-r from-emerald-500/12 via-amber-400/12 to-[#968BFF]/15 backdrop-blur-md shadow-lg">
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
        <span>🎄</span>
        <span>Christmas &amp; New Year Kickstart</span>
      </span>
      <span className="text-xs text-[#334155] dark:text-[#DFD9FF] hidden sm:inline">
        Begin 2027 coding prep with <strong className="text-[#0F172A] dark:text-[#FEFEFF]">5 Free Questions</strong> (No Card Needed)
      </span>
      <span className="px-2 py-0.5 rounded-md bg-amber-100/90 dark:bg-[#0D0F1B]/80 border border-amber-500/35 dark:border-amber-400/30 text-[11px] font-mono text-amber-900 dark:text-amber-200">
        {timeLeft.days}d {timeLeft.hours}h {timeLeft.mins}m left
      </span>
      {onOpenDownload && (
        <button
          type="button"
          onClick={onOpenDownload}
          className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-emerald-700 hover:text-emerald-800 dark:text-emerald-300 dark:hover:text-emerald-200 underline underline-offset-4 cursor-pointer"
        >
          <Sparkles className="w-3 h-3" />
          <span>Claim Free</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      )}
    </div>
  );
}
