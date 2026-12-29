'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Sparkles,
  Zap,
  ShieldCheck,
  Download,
  HelpCircle,
  Lock,
  ArrowRight,
  ExternalLink,
  Cpu,
  KeyRound,
  Server,
  Github,
} from 'lucide-react';
import { ComparisonTable } from './comparison-table';

interface PricingTier {
  id: string;
  name: string;
  tagline: string;
  costLabel: string;
  costSublabel: string;
  badge?: string;
  isPopular?: boolean;
  features: { text: string; highlight?: boolean }[];
  ctaText: string;
  ctaHref: string;
  footerNote: string;
  isExternal?: boolean;
}

const PRICING_TIERS: PricingTier[] = [
  {
    id: 'free-trial',
    name: 'Free Trial',
    tagline: 'Try Managed Cloud AI with GitHub or Google sign-in',
    costLabel: '$0',
    costSublabel: '5 lifetime free questions included',
    badge: 'Starter Trial',
    features: [
      { text: '5 Managed AI Q&A turns (Gemini or Claude)', highlight: true },
      { text: 'Zero API key setup — powered by Codia Cloud' },
      { text: '4-window desktop HUD + global hotkeys' },
      { text: 'Adjustable 10%–100% workspace overlay opacity' },
      { text: 'One-click GitHub & Google authentication' },
      { text: 'Instant upgrade inside Settings > Account' },
    ],
    ctaText: 'Download Free App',
    ctaHref: '/download',
    footerNote: 'Sign-in required · No credit card needed',
  },
  {
    id: 'codia-pro',
    name: 'Codia Pro',
    tagline: 'Full study, mock prep & coding copilot for developers',
    costLabel: '$15',
    costSublabel: 'per month · billed via Dodo Payments',
    badge: 'Most Popular',
    isPopular: true,
    features: [
      { text: '500 Managed AI questions / month', highlight: true },
      { text: 'Instant Screenshot OCR & code explanation (Ctrl+Shift+S)', highlight: true },
      { text: 'Live speech transcription & study coaching (Ctrl+Space)' },
      { text: 'Executive Meeting Recap on demand' },
      { text: 'Personal Resume Context (PDF / DOCX grounding)' },
      { text: 'Switch freely between Gemini & Claude models' },
    ],
    ctaText: 'Download & Upgrade in App',
    ctaHref: '/download',
    footerNote: 'Cancel or manage anytime in Dodo Billing Portal',
  },
  {
    id: 'codia-team',
    name: 'Codia Team',
    tagline: 'High-volume monthly capacity for intensive prep & teams',
    costLabel: 'Team Plan',
    costSublabel: 'monthly subscription · view live rate at checkout',
    badge: 'High Volume',
    features: [
      { text: '2,000 Managed AI questions / month', highlight: true },
      { text: 'Every Pro capability unlocked (OCR, Voice, Recap, Resume)' },
      { text: '4x monthly question quota across Gemini & Claude' },
      { text: 'Priority cloud proxy routing & server quota ledger' },
      { text: 'Self-serve invoice & subscription portal via Dodo' },
      { text: 'Built for daily engineering study & team meetings' },
    ],
    ctaText: 'Download & Upgrade in App',
    ctaHref: '/download',
    footerNote: 'Managed monthly billing · Cancel anytime in Dodo Portal',
  },
];

interface PricingProps {
  showHeader?: boolean;
}

export function Pricing({ showHeader = false }: PricingProps) {
  return (
    <section id="pricing" className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Background Accent Gradients */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[900px] h-[550px] bg-gradient-to-tr from-[#968BFF]/15 via-[#5F84FF]/10 to-transparent blur-[140px] pointer-events-none -z-10" />

      {/* Optional Standalone Section Header */}
      {showHeader && (
        <div className="text-center max-w-3xl mx-auto mb-14">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#141727] border border-[#968BFF]/30 text-xs font-mono text-[#968BFF] uppercase tracking-wider mb-4 shadow-sm"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <KeyRound className="w-3.5 h-3.5 text-[#968BFF]" />
            <span>Transparent Cost Architecture</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="text-3xl sm:text-5xl font-extrabold text-[#FEFEFF] tracking-tight leading-[1.15]"
          >
            Start Free.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FEFEFF] via-[#968BFF] to-[#5F84FF]">
              Upgrade When Ready.
            </span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 text-base sm:text-lg text-[#A5A9C5] leading-relaxed"
          >
            Sign in inside Codia to get 5 free Managed AI questions with zero API key setup. Upgrade to Pro or Team for monthly quotas and full OCR, Voice, Recap, and Resume tools.
          </motion.p>
        </div>
      )}

      {/* 3 PRICING TIERS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch max-w-6xl mx-auto">
        {PRICING_TIERS.map((tier, idx) => {
          return (
            <motion.div
              key={tier.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 * idx, ease: [0.22, 1, 0.36, 1] }}
              className={`rounded-3xl p-7 sm:p-8 flex flex-col justify-between transition-all relative ${
                tier.isPopular
                  ? 'bg-[#141727] border-2 border-[#968BFF] shadow-[0_0_35px_-5px_rgba(150,139,255,0.35)] lg:-translate-y-2'
                  : 'bg-[#141727]/80 border border-[#968BFF]/20 shadow-xl hover:border-[#968BFF]/50'
              }`}
            >
              {/* Highlight Badge */}
              {tier.badge && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-[#0D0F1B] border border-[#968BFF]/40 text-[11px] font-mono font-bold text-[#968BFF] uppercase tracking-wider shadow-sm flex items-center gap-1.5 whitespace-nowrap">
                  <span>{tier.badge}</span>
                </div>
              )}

              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-[#FEFEFF]">{tier.name}</h3>
                <p className="text-xs text-[#A5A9C5] mt-1 min-h-[20px]">{tier.tagline}</p>

                {/* Price Display */}
                <div className="mt-6 pb-6 border-b border-[#968BFF]/15">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl sm:text-4xl font-extrabold text-[#FEFEFF] tracking-tight">
                      {tier.costLabel}
                    </span>
                  </div>
                  <span className="text-[11px] text-[#A5A9C5] block mt-1 font-mono">
                    {tier.costSublabel}
                  </span>
                </div>

                {/* Features List */}
                <div className="mt-6 space-y-3">
                  <span className="text-[11px] uppercase tracking-wider text-[#968BFF] block font-semibold font-mono">
                    Architecture Specifications:
                  </span>
                  {tier.features.map((feature, fIdx) => (
                    <div key={fIdx} className="flex items-start gap-2.5 text-xs text-[#A5A9C5]">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          feature.highlight ? 'text-[#968BFF]' : 'text-emerald-400'
                        }`}
                      />
                      <span className={feature.highlight ? 'text-[#FEFEFF] font-semibold' : ''}>
                        {feature.text}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Call to Action Button */}
              <div className="mt-8 pt-6 border-t border-[#968BFF]/15">
                {tier.isExternal ? (
                  <a
                    href={tier.ctaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3.5 rounded-xl text-xs sm:text-sm font-bold text-center transition-all flex items-center justify-center gap-2 bg-[#0D0F1B] border border-[#968BFF]/25 hover:border-[#968BFF] text-[#DFD9FF] hover:text-[#FEFEFF] shadow-sm cursor-pointer"
                  >
                    <Github className="w-4 h-4 text-[#968BFF]" />
                    <span>{tier.ctaText}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#A5A9C5]" />
                  </a>
                ) : (
                  <Link
                    href={tier.ctaHref}
                    className={`w-full py-3.5 rounded-xl text-xs sm:text-sm font-bold text-center block transition-all cursor-pointer ${
                      tier.isPopular
                        ? 'bg-gradient-to-r from-[#968BFF] to-[#5F84FF] text-white shadow-[0_4px_20px_-2px_rgba(150,139,255,0.45)] hover:shadow-[0_6px_25px_-2px_rgba(150,139,255,0.65)] hover:brightness-110 active:scale-98'
                        : 'bg-[#0D0F1B] border border-[#968BFF]/25 hover:border-[#968BFF] text-[#DFD9FF] hover:text-[#FEFEFF]'
                    }`}
                  >
                    {tier.ctaText}
                  </Link>
                )}
                <div className="mt-2.5 text-center text-[10px] text-[#7C809E] font-mono">
                  {tier.footerNote}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* ARCHITECTURAL COMPARISON MATRIX COMPONENT EMBED */}
      <ComparisonTable />
    </section>
  );
}
