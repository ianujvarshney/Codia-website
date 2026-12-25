'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { HOLIDAY_CAMPAIGN_END_MS } from './HolidayOverlay';

interface SantaLogoMarkProps {
  size?: number;
  priority?: boolean;
}

export function SantaLogoMark({ size = 28, priority = false }: SantaLogoMarkProps) {
  const [showHat, setShowHat] = useState(false);

  useEffect(() => {
    setShowHat(Date.now() <= HOLIDAY_CAMPAIGN_END_MS);
  }, []);

  return (
    <span className="relative inline-flex items-center justify-center shrink-0">
      <Image
        src="/logo.png"
        alt="Codia Logo"
        width={size}
        height={size}
        className="rounded-full transition-transform group-hover:scale-105"
        priority={priority}
      />
      {showHat && (
        <svg
          aria-hidden="true"
          viewBox="0 0 64 58"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="pointer-events-none absolute -top-3 -right-2 w-6 h-5 rotate-[18deg] drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]"
        >
          <path
            d="M10 38C12 18 28 6 48 12C52 13 55 17 53 21C49 23 44 26 42 36L10 38Z"
            fill="#DC2626"
          />
          <path
            d="M12 36C15 20 29 10 46 13"
            stroke="#EF4444"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="53" cy="18" r="6.5" fill="#F8FAFC" />
          <rect x="6" y="34" width="42" height="11" rx="5.5" fill="#F8FAFC" />
        </svg>
      )}
    </span>
  );
}
