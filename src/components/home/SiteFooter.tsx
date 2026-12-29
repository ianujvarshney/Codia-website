'use client';

import React from 'react';
import Link from 'next/link';
import { SantaLogoMark } from '@/components/holiday/SantaLogoMark';

export function SiteFooter() {
  const currentYear = new Date().getFullYear();

  const productLinks = [
    { label: 'Features & Architecture', href: '/features' },
    { label: 'Practice & Workflows', href: '/how-it-works' },
    { label: 'Pricing & Plans', href: '/pricing' },
    { label: 'Security & Privacy', href: '/security' },
    { label: 'Technical FAQ & Hotkeys', href: '/faq' },
    { label: 'Download Desktop Client', href: '/download' },
  ];

  const defaultHotkeys = [
    { label: 'Capture & OCR', key: 'Ctrl+Shift+S' },
    { label: 'Voice Listening', key: 'Ctrl+Space' },
    { label: 'Send / Assist', key: 'Ctrl+Enter' },
    { label: 'Toggle HUD Overlay', key: 'Ctrl+Shift+C' },
    { label: 'Mouse Click-Through', key: 'Alt+A' },
  ];

  return (
    <footer className="relative bg-[#090B14] text-[#FEFEFF] border-t border-[#968BFF]/15 pt-16 pb-12 overflow-hidden transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-[#968BFF]/15">
          {/* Brand Column */}
          <div className="md:col-span-1 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5 group">
              <SantaLogoMark size={28} />
              <span className="font-bold tracking-tight text-[#FEFEFF] text-lg">Codia</span>
            </Link>
            <p className="text-xs text-[#A5A9C5] leading-relaxed max-w-xs">
              Private AI desktop copilot engineered for coding practice, mock interview preparation, technical study, and engineering meeting notes.
            </p>
            <div className="flex items-center gap-2 text-[11px] font-mono text-[#A5A9C5]">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>Desktop Copilot · Windows Release</span>
            </div>
          </div>

          {/* Product & Navigation */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-[#968BFF] mb-4 font-semibold">Product</h4>
            <ul className="space-y-2.5 text-xs text-[#A5A9C5]">
              {productLinks.map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="hover:text-[#968BFF] transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* System Hotkeys */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-[#968BFF] mb-4 font-semibold">Default Hotkeys</h4>
            <ul className="space-y-2 text-xs font-mono text-[#A5A9C5]">
              {defaultHotkeys.map((hk) => (
                <li key={hk.label} className="flex items-center justify-between">
                  <span>{hk.label}</span>
                  <span className="text-[#FEFEFF] font-medium">{hk.key}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform Transparency */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-[#968BFF] mb-4 font-semibold">Platform Transparency</h4>
            <p className="text-xs text-[#A5A9C5] leading-relaxed">
              Codia runs natively on desktop with transient in-memory screen analysis, optional local Whisper transcription, and encrypted TLS 1.3 requests to Gemini and Claude via CodiaBackend. Intended solely for mock practice, interview preparation, study, and personal notes.
            </p>
          </div>
        </div>

        {/* Intended Use & Assessment Policy Disclaimer */}
        <div className="mt-6 p-4 rounded-xl bg-[#141727]/80 border border-amber-500/25 text-[11px] text-[#A5A9C5] leading-relaxed">
          <strong className="text-[#FEFEFF]">Intended Use &amp; Assessment Disclaimer:</strong> Codia&apos;s interview assistance features are intended solely for mock practice and interview preparation and are not permitted during proctored, recorded, or live assessments. Codia does not guarantee undetectability, does not conceal its use from interviewers or proctoring tools, and makes no claims of bypassing any assessment.
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-[#A5A9C5]">
          <div>
            &copy; {currentYear} Codia Technologies. All rights reserved.
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/features" className="hover:text-[#FEFEFF] transition-colors">
              Features
            </Link>
            <Link href="/pricing" className="hover:text-[#FEFEFF] transition-colors">
              Pricing
            </Link>
            <Link href="/terms" className="hover:text-[#FEFEFF] transition-colors">
              Terms
            </Link>
            <Link href="/privacy" className="hover:text-[#FEFEFF] transition-colors">
              Privacy
            </Link>
            <Link href="/refund-policy" className="hover:text-[#FEFEFF] transition-colors">
              Refund Policy
            </Link>
            <Link href="/download" className="text-[#968BFF] hover:underline font-semibold">
              Download Client ↑
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
