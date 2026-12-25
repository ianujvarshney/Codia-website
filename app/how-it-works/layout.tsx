import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'How It Works — Technical Practice & Study Pipeline',
  description:
    'Understand how Codia structures real-time study assistance, mock practice, algorithmic DSA explanations, system design breakdowns, and meeting recaps.',
  alternates: {
    canonical: '/how-it-works',
  },
  openGraph: {
    title: 'How It Works — Technical Practice & Study Pipeline | Codia AI',
    description:
      'Understand how Codia structures real-time study assistance, mock practice, algorithmic DSA explanations, system design breakdowns, and meeting recaps.',
    url: `${SITE_URL}/how-it-works`,
    images: [
      {
        url: `${SITE_URL}/codia-christmas-og.jpg?v=xmas26`,
        type: 'image/jpeg',
        width: 1200,
        height: 628,
        alt: 'How Codia Works — Technical Prep & Coding Copilot',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'How It Works — Technical Practice & Study Pipeline | Codia AI',
    description:
      'Understand how Codia structures real-time study assistance, mock practice, algorithmic DSA explanations, system design breakdowns, and meeting recaps.',
    images: [`${SITE_URL}/codia-christmas-og.jpg?v=xmas26`],
  },
};

export default function HowItWorksLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
