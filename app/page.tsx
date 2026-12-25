'use client';

import React, { useState } from 'react';
import { SiteNavbar } from '@/components/home/SiteNavbar';
import { InteractiveHero2D } from '@/components/home/InteractiveHero2D';
import { ProductIntroduction } from '@/components/home/ProductIntroduction';
import { FourWindowShowcase } from '@/components/home/FourWindowShowcase';
import { HowItWorksWorkflow } from '@/components/home/HowItWorksWorkflow';
import { CoreCapabilities } from '@/components/home/CoreCapabilities';
import { ProductDemoVideo } from '@/components/home/ProductDemoVideo';
import { PrivacyAndProtection } from '@/components/home/PrivacyAndProtection';
import { FinalDownloadCta } from '@/components/home/FinalDownloadCta';
import { SiteFooter } from '@/components/home/SiteFooter';
import { DownloadModal } from '@/components/home/DownloadModal';

export default function HomePage() {
  const [downloadModalOpen, setDownloadModalOpen] = useState(false);

  const handleOpenDownload = () => {
    setDownloadModalOpen(true);
  };

  const handleCloseDownload = () => {
    setDownloadModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F7F8FC] text-[#0F172A] dark:bg-[#0D0F1B] dark:text-[#FEFEFF] flex flex-col transition-colors duration-300">
      {/* 0. Fixed Top Navigation */}
      <SiteNavbar onOpenDownload={handleOpenDownload} />

      <main className="flex-1 w-full">
        {/* 1. Interactive 2D Animated Hero Experience */}
        <InteractiveHero2D onOpenDownload={handleOpenDownload} />

        {/* 2. Product Introduction */}
        <ProductIntroduction />

        {/* 3. Four-Window Experience */}
        <FourWindowShowcase />

        {/* 4. How It Works Pipeline */}
        <HowItWorksWorkflow />

        {/* 5. Core Capabilities */}
        <CoreCapabilities />

        {/* 6. Product Demo Video */}
        <ProductDemoVideo />

        {/* 7. Privacy and Platform Protection */}
        <PrivacyAndProtection />

        {/* 8. Final Download CTA */}
        <FinalDownloadCta onOpenDownload={handleOpenDownload} />
      </main>

      {/* 9. Premium Footer */}
      <SiteFooter />

      {/* Interactive Platform Download Modal */}
      <DownloadModal isOpen={downloadModalOpen} onClose={handleCloseDownload} />
    </div>
  );
}
