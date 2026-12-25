import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Pricing & AI Usage Economics — Bring Your Own Key',
  description:
    'Codia desktop client is free to use with your own API credentials. Transparent usage economics with direct Gemini and Claude cloud API billing and optional local Whisper compute.',
  alternates: {
    canonical: '/pricing',
  },
  openGraph: {
    title: 'Pricing & AI Usage Economics — Bring Your Own Key | Codia AI',
    description:
      'Codia desktop client is free to use with your own API credentials. Transparent usage economics with direct Gemini and Claude cloud API billing and optional local Whisper compute.',
    url: `${SITE_URL}/pricing`,
    images: [
      {
        url: `${SITE_URL}/codia-christmas-og.jpg?v=xmas26`,
        type: 'image/jpeg',
        width: 1200,
        height: 628,
        alt: 'Codia Pricing & Plans',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Pricing & AI Usage Economics — Free Trial, Pro & Team | Codia AI',
    description:
      'Start free with 5 AI questions (no credit card needed) or upgrade to Codia Pro & Team with managed Gemini and Claude routing plus local Whisper speech transcription.',
    images: [`${SITE_URL}/codia-christmas-og.jpg?v=xmas26`],
  },
};

export default function PricingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
