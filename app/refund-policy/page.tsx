'use client';

import React from 'react';
import { SiteNavbar } from '@/components/home/SiteNavbar';
import { SiteFooter } from '@/components/home/SiteFooter';

export default function RefundPolicyPage() {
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
              Refund &amp; Cancellation Policy
            </h1>
            <p className="mt-2 text-xs font-mono text-[#A5A9C5]">Last updated: December 2026</p>
          </div>

          <section className="space-y-3 text-sm text-[#A5A9C5] leading-relaxed">
            <h2 className="text-lg font-bold text-[#FEFEFF]">1. Free Trial Before Upgrading</h2>
            <p>
              Every Codia account includes 5 free lifetime Managed AI questions with no credit card required so you can verify desktop compatibility, latency, and HUD workflows before purchasing a subscription.
            </p>
          </section>

          <section className="space-y-3 text-sm text-[#A5A9C5] leading-relaxed">
            <h2 className="text-lg font-bold text-[#FEFEFF]">2. Subscription Cancellations</h2>
            <p>
              You can cancel your Codia Pro or Codia Team subscription at any time directly through the Dodo Payments Customer Portal accessible from Settings &gt; Account &gt; Manage Billing. Access remains active until the end of your current billing period.
            </p>
          </section>

          <section className="space-y-3 text-sm text-[#A5A9C5] leading-relaxed">
            <h2 className="text-lg font-bold text-[#FEFEFF]">3. Refund Eligibility</h2>
            <p>
              If you experience a duplicate charge, technical outage preventing usage after purchase, or an unintentional renewal, refund requests within 7 days of billing are reviewed in coordination with our Merchant of Record, Dodo Payments. Subscriptions with substantial consumed monthly quota may be ineligible for full refunds except where required by applicable law.
            </p>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
