'use client';

import React from 'react';
import { SiteNavbar } from '@/components/home/SiteNavbar';
import { SiteFooter } from '@/components/home/SiteFooter';

export default function TermsPage() {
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
              Terms of Service
            </h1>
            <p className="mt-2 text-xs font-mono text-[#A5A9C5]">Last updated: December 2026</p>
          </div>

          <section className="space-y-3 text-sm text-[#A5A9C5] leading-relaxed">
            <h2 className="text-lg font-bold text-[#FEFEFF]">1. Service Description</h2>
            <p>
              Codia provides a desktop AI productivity and technical preparation application paired with authenticated Managed Cloud AI routing, speech transcription support, and screen analysis tools.
            </p>
          </section>

          <section className="space-y-3 text-sm text-[#A5A9C5] leading-relaxed">
            <h2 className="text-lg font-bold text-[#FEFEFF]">2. Accounts, Free Trial &amp; Quotas</h2>
            <p>
              Access to Managed AI requires signing in with an eligible GitHub or Google account. New Free Trial accounts include 5 lifetime Managed AI questions. Paid plans (Codia Pro and Codia Team) include recurring monthly question quotas synced to your account.
            </p>
          </section>

          <section className="space-y-3 text-sm text-[#A5A9C5] leading-relaxed">
            <h2 className="text-lg font-bold text-[#FEFEFF]">3. Billing &amp; Subscriptions</h2>
            <p>
              Payments, tax collection, invoices, and subscription renewals are processed by Dodo Payments as Merchant of Record. Subscriptions renew monthly unless canceled prior to the next billing date via the Dodo Billing Portal inside Codia Settings &gt; Account.
            </p>
          </section>

          <section className="space-y-3 text-sm text-[#A5A9C5] leading-relaxed">
            <h2 className="text-lg font-bold text-[#FEFEFF]">4. Acceptable Use</h2>
            <p>
              Codia is designed strictly for interview preparation, mock practice, algorithmic study, and personal engineering meeting notes. You agree to comply with all applicable employer, academic, and assessment rules, and not to use the service to misrepresent work during prohibited proctored assessments, bypass quota limits, share account tokens, reverse-engineer license verification, or automate bulk requests against Codia endpoints. We reserve the right to suspend accounts involved in abuse or fraud.
            </p>
          </section>

          <section className="space-y-3 text-sm text-[#A5A9C5] leading-relaxed">
            <h2 className="text-lg font-bold text-[#FEFEFF]">5. Disclaimers</h2>
            <p>
              AI outputs are provided &ldquo;as is&rdquo; without warranty of accuracy. Local overlay opacity and workspace privacy preferences depend on host OS window managers and user configuration.
            </p>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
