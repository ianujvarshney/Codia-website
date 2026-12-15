'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { CheckCircle2, ArrowRight, RefreshCw, ShieldCheck } from 'lucide-react';
import { SiteNavbar } from '@/components/home/SiteNavbar';
import { SiteFooter } from '@/components/home/SiteFooter';

export default function CheckoutSuccessPage() {
  return (
    <div className="relative min-h-screen bg-[#0D0F1B] text-[#FEFEFF] flex flex-col">
      <SiteNavbar />

      <main className="flex-1 pt-32 pb-20 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="max-w-xl w-full rounded-3xl bg-[#141727]/90 border border-[#968BFF]/30 p-8 sm:p-10 text-center shadow-2xl">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 mx-auto flex items-center justify-center mb-6"
          >
            <CheckCircle2 className="w-8 h-8" />
          </motion.div>

          <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 block mb-2">
            Dodo Payments · Verified
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-[#FEFEFF] tracking-tight">
            Payment Successful
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#A5A9C5] leading-relaxed">
            Your Codia subscription is active. Switch back to the Codia desktop app — your plan and monthly AI question quota sync automatically when the window regains focus.
          </p>

          <div className="mt-6 p-4 rounded-2xl bg-[#0D0F1B] border border-[#968BFF]/20 text-left text-xs text-[#A5A9C5] space-y-2 font-mono">
            <div className="flex items-center gap-2 text-[#DFD9FF]">
              <RefreshCw className="w-3.5 h-3.5 text-[#968BFF] shrink-0" />
              <span>If your plan shows Free, open Settings &gt; Account and click Refresh.</span>
            </div>
            <div className="flex items-center gap-2 text-[#DFD9FF]">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Signed entitlements sync directly from Codia servers.</span>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href="codia://billing/success"
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#968BFF] to-[#5F84FF] text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-lg hover:brightness-110 transition-all"
            >
              <span>Return to Codia App</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <Link
              href="/pricing"
              className="px-6 py-3 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/25 text-[#DFD9FF] hover:border-[#968BFF] text-sm font-semibold inline-flex items-center justify-center transition-all"
            >
              View Plans
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
