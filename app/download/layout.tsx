import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Download Codia Desktop Client — Windows & macOS',
  description:
    'Download the Codia desktop assistant for Windows and macOS. Track official release package availability or build directly from the source repository.',
  alternates: {
    canonical: '/download',
  },
  openGraph: {
    title: 'Download Codia Desktop Client — Windows & macOS | Codia AI',
    description:
      'Download the Codia desktop assistant for Windows and macOS. Track official release package availability or build directly from the source repository.',
    url: `${SITE_URL}/download`,
    images: [
      {
        url: `${SITE_URL}/codia-christmas-og.jpg?v=xmas26`,
        type: 'image/jpeg',
        width: 1200,
        height: 628,
        alt: 'Download Codia Desktop Client',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Download Codia Desktop Client — Windows & macOS | Codia AI',
    description:
      'Download the Codia desktop assistant for Windows and macOS. Track official release package availability or build directly from the source repository.',
    images: [`${SITE_URL}/codia-christmas-og.jpg?v=xmas26`],
  },
};

export default function DownloadLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
