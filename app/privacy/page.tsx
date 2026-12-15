'use client';

import React from 'react';
import { SiteNavbar } from '@/components/home/SiteNavbar';
import { SiteFooter } from '@/components/home/SiteFooter';

export default function PrivacyPage() {
  return (
    <div className="relative min-h-screen bg-[#0D0F1B] text-[#FEFEFF] flex flex-col">
      <SiteNavbar />

      <main className="flex-1 pt-28 sm:pt-36 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="border-b border-[#968BFF]/20 pb-6">
            <span className="text-xs font-mono uppercase tracking-wider text-[#968BFF]">
              Legal · Codia Technologies
            </span>
            <h1 className="mt-2 text-3xl sm:text-5xl font-extrabold tracking-tight text-[#FEFEFF]">
              Privacy Policy
            </h1>
            <p className="mt-2 text-xs font-mono text-[#A5A9C5]">Last updated: December 2026</p>
          </div>

          <section className="space-y-3 text-sm text-[#A5A9C5] leading-relaxed">
            <h2 className="text-lg font-bold text-[#FEFEFF]">1. Information We Collect</h2>
            <p>
              When you sign in via Supabase OAuth (GitHub or Google), we receive your user ID and email address to authenticate sessions, issue signed plan entitlements, and meter your AI question quota.
            </p>
          </section>

          <section className="space-y-3 text-sm text-[#A5A9C5] leading-relaxed">
            <h2 className="text-lg font-bold text-[#FEFEFF]">2. Prompts, Screenshots &amp; Usage Ledger</h2>
            <p>
              When using Managed Cloud AI, your prompts and screenshot payloads are forwarded over encrypted HTTPS to configured model providers (Google Gemini or Anthropic Claude) solely to generate your answer. Codia records only operational usage metadata (provider, feature key, token counts, and request status) in the quota ledger.
            </p>
          </section>

          <section className="space-y-3 text-sm text-[#A5A9C5] leading-relaxed">
            <h2 className="text-lg font-bold text-[#FEFEFF]">3. Payment Information</h2>
            <p>
              All payment card and UPI/billing details are collected directly by Dodo Payments. Codia never stores raw credit card numbers or banking credentials, retaining only customer, subscription, and plan status identifiers.
            </p>
          </section>

          <section className="space-y-3 text-sm text-[#A5A9C5] leading-relaxed">
            <h2 className="text-lg font-bold text-[#FEFEFF]">4. Local Storage &amp; Session Control</h2>
            <p>
              Session tokens and signed entitlement tokens are encrypted on your local device using Electron safeStorage. Signing out in Settings &gt; Account clears local authentication and entitlement state immediately.
            </p>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
