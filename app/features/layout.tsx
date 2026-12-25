import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Features — Multimodal Vision, Dual Speech & HUD Transforms',
  description:
    "Explore Codia's modular AI engine: dual speech audio pipelines, direct multimodal vision analysis, and 8 one-tap adaptive answer transforms.",
  alternates: {
    canonical: '/features',
  },
  openGraph: {
    title: 'Features — Multimodal Vision, Dual Speech & HUD Transforms | Codia AI',
    description:
      "Explore Codia's modular AI engine: dual speech audio pipelines, direct multimodal vision analysis, and 8 one-tap adaptive answer transforms.",
    url: `${SITE_URL}/features`,
    images: [
      {
        url: `${SITE_URL}/codia-christmas-og.jpg?v=xmas26`,
        type: 'image/jpeg',
        width: 1200,
        height: 628,
        alt: 'Codia Features — Desktop Architecture',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Features — Multimodal Vision, Dual Speech & HUD Transforms | Codia AI',
    description:
      "Explore Codia's modular AI engine: dual speech audio pipelines, direct multimodal vision analysis, and 8 one-tap adaptive answer transforms.",
    images: [`${SITE_URL}/codia-christmas-og.jpg?v=xmas26`],
  },
};

export default function FeaturesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
