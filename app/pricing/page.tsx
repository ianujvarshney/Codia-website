'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { SiteNavbar } from '@/components/home/SiteNavbar';
import { SiteFooter } from '@/components/home/SiteFooter';
import { Pricing } from '@/components/pricing';
import {
  Sparkles,
  ArrowRight,
  Download,
  ShieldCheck,
  CheckCircle2,
  KeyRound,
  Coins,
  Cpu,
} from 'lucide-react';

export default function PricingPage() {
  return (
    <div className="relative min-h-screen bg-[#0D0F1B] text-[#FEFEFF] flex flex-col transition-colors duration-300">
      <SiteNavbar />

      <main className="flex-1 pt-28 sm:pt-36 pb-20">
        {/* Ambient Top Glow */}
        <div className="absolute top-12 left-1/2 -translate-x-1/2 w-[900px] h-[400px] bg-gradient-to-tr from-[#968BFF]/20 via-[#5F84FF]/15 to-transparent blur-[140px] pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Page Hero with Homepage-Grade Staggered Entrance Animations */}
          <div className="text-center max-w-3xl mx-auto mb-14">
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#141727] border border-[#968BFF]/30 text-xs font-mono text-[#968BFF] uppercase tracking-wider mb-5 shadow-lg"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <KeyRound className="w-3.5 h-3.5 text-[#968BFF]" />
              <span>Managed AI Subscriptions</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="text-4xl sm:text-6xl font-extrabold text-[#FEFEFF] tracking-tight leading-[1.12]"
            >
              Start Free.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FEFEFF] via-[#968BFF] to-[#5F84FF]">
                Scale Your Prep &amp; Practice.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 text-base sm:text-lg text-[#A5A9C5] leading-relaxed max-w-2xl mx-auto"
            >
              Every new Codia account starts with 5 Managed AI questions free. Subscribe to Codia Pro or Team inside the app to unlock 500–2,000 monthly questions, Screenshot OCR, Live Speech, Meeting Recap, and Resume Context.
            </motion.p>

            {/* Quick Assurance Pills */}
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 flex flex-wrap items-center justify-center gap-2"
            >
              {['5 Free Trial Questions', 'Zero API Key Setup', 'Gemini & Claude Managed Proxy', 'Cancel Anytime via Dodo Portal'].map((tag) => (
                <span
                  key={tag}
                  className="px-3.5 py-1 rounded-full text-xs font-mono bg-[#141727]/80 border border-[#968BFF]/20 text-[#DFD9FF] shadow-sm"
                >
                  {tag}
                </span>
              ))}
            </motion.div>
          </div>

          {/* Main Pricing Component (Tiers Grid & Architectural Comparison Table) */}
          <Pricing showHeader={false} />

          {/* Cost Model Summary & Transparency Card with Scroll Reveal */}
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="mt-20 p-8 sm:p-10 rounded-3xl bg-[#141727]/90 border border-[#968BFF]/20 max-w-4xl mx-auto text-center shadow-2xl"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#0D0F1B] border border-[#968BFF]/25 text-[#968BFF] mx-auto flex items-center justify-center mb-4 shadow-sm">
              <Coins className="w-6 h-6" />
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-[#FEFEFF]">
              Simple Managed Billing · Instant App Sync
            </h3>
            <p className="text-xs sm:text-sm text-[#A5A9C5] mt-2 max-w-xl mx-auto leading-relaxed">
              Sign in with GitHub or Google inside the Codia desktop client to track your question quota and manage subscriptions seamlessly via Dodo Payments.
            </p>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-[#FEFEFF] font-mono text-left max-w-3xl mx-auto">
              <div className="p-3.5 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/15">
                <span className="text-[#968BFF] font-bold block mb-1">Managed Cloud Proxy</span>
                <p className="text-[#A5A9C5] text-[11px] font-sans">
                  Access Gemini and Claude models directly through Codia servers with one unified monthly question quota.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/15">
                <span className="text-emerald-400 font-bold block mb-1">Signed Entitlements</span>
                <p className="text-[#A5A9C5] text-[11px] font-sans">
                  Every checkout syncs Ed25519-signed plan entitlements directly to your desktop app within seconds.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/15">
                <span className="text-[#FEFEFF] font-bold block mb-1">Self-Serve Portal</span>
                <p className="text-[#A5A9C5] text-[11px] font-sans">
                  Download invoices, update payment methods, or cancel anytime through your Dodo Customer Portal.
                </p>
              </div>
            </div>
          </motion.section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
