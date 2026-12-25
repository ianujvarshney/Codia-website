import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Security Architecture — Local Key Vault & Privacy Boundaries',
  description:
    "Review Codia's security architecture: local API key vault, encrypted HTTPS cloud connections, memory-only screen captures, and operating system display affinity protection.",
  alternates: {
    canonical: '/security',
  },
  openGraph: {
    title: 'Security Architecture — Local Key Vault & Privacy Boundaries | Codia AI',
    description:
      "Review Codia's security architecture: local API key vault, encrypted HTTPS cloud connections, memory-only screen captures, and operating system display affinity protection.",
    url: `${SITE_URL}/security`,
    images: [
      {
        url: `${SITE_URL}/codia-christmas-og.jpg?v=xmas26`,
        type: 'image/jpeg',
        width: 1200,
        height: 628,
        alt: 'Codia Security Architecture & Privacy Controls',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Security Architecture — Local Privacy & Overlay Controls | Codia AI',
    description:
      "Review Codia's security architecture: encrypted HTTPS cloud routing, ephemeral memory-only screen captures, local Whisper speech processing, and workspace overlay controls.",
    images: [`${SITE_URL}/codia-christmas-og.jpg?v=xmas26`],
  },
};

export default function SecurityLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
