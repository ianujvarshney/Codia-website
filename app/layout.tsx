import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/hooks/useTheme';
import { HolidayOverlay } from '@/components/holiday/HolidayOverlay';
import { SITE_URL } from '@/lib/site';

const googleSiteVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Codia - AI Desktop Copilot',
    template: '%s | Codia',
  },
  description:
    'Your real-time desktop AI copilot for engineering calls, mock technical practice, and study workflows.',
  applicationName: 'Codia',
  authors: [{ name: 'Codia Engineering Team', url: SITE_URL }],
  creator: 'Codia Technologies',
  publisher: 'Codia Technologies',
  keywords: [
    'AI Desktop Assistant',
    'Mock Interview Preparation',
    'Coding Practice Copilot',
    'Engineering Meeting Notes',
    'Algorithm Study Assistant',
    'System Design Study',
    'Desktop HUD',
    'Real-time Audio Transcription',
    'Workspace Display Privacy',
    'Whisper Speech Recognition',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: 'Codia',
    title: 'Merry Christmas! Codia — AI Desktop Copilot (5 Free Qs)',
    description:
      'Start 2027 coding prep with 5 Free Questions (no card needed). Real-time screen study, Big-O explanations & local Whisper voice notes.',
    images: [
      {
        url: `${SITE_URL}/codia-christmas-og.jpg?v=xmas26`,
        secureUrl: `${SITE_URL}/codia-christmas-og.jpg?v=xmas26`,
        type: 'image/jpeg',
        width: 1200,
        height: 628,
        alt: 'Merry Christmas — Codia AI Desktop Copilot',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Merry Christmas! Codia — AI Desktop Copilot (5 Free Qs)',
    description:
      'Start 2027 coding prep with 5 Free Questions (no card needed). Real-time screen study, Big-O explanations & local Whisper voice notes.',
    images: [`${SITE_URL}/codia-christmas-og.jpg?v=xmas26`],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  alternates: {
    canonical: '/',
  },
  ...(googleSiteVerification
    ? { verification: { google: googleSiteVerification } }
    : {}),
  icons: {
    icon: [
      { url: '/favicon-48x48.png', type: 'image/png', sizes: '48x48' },
      { url: '/favicon-96x96.png', type: 'image/png', sizes: '96x96' },
      { url: '/favicon-192x192.png', type: 'image/png', sizes: '192x192' },
      { url: '/app-icon.png', type: 'image/png', sizes: '512x512' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
    shortcut: ['/favicon.ico'],
  },
};

// Structured Schema for an AI Desktop Application (schema.org)
const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'Codia',
  alternateName: 'Codia AI Desktop Assistant',
  applicationCategory: 'DeveloperApplication',
  operatingSystem: 'Windows 10/11 (64-bit), macOS 12.0+',
  description:
    'Private AI desktop copilot engineered for mock interview preparation, algorithmic study, and engineering meeting notes with real-time speech transcription and floating HUD overlays.',
  url: SITE_URL,
  softwareVersion: '1.0.0',
  featureList: [
    'Four synchronized native floating windows (Island dock, Solution HUD, Chat, and Preferences)',
    'Optional local speech-to-text transcription via whisper.cpp',
    'Direct in-memory screen analysis with multimodal models (Gemini & Claude)',
    'Adjustable workspace overlay opacity (10%–100%) & instant hide shortcut',
    'Global keyboard shortcuts and transparent click-through mouse mode',
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth font-sans" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('codia-theme');if(t==='light'){document.documentElement.classList.remove('dark');document.documentElement.classList.add('light');document.documentElement.style.colorScheme='light';}else{document.documentElement.classList.add('dark');document.documentElement.classList.remove('light');document.documentElement.style.colorScheme='dark';}}catch(e){}})();`,
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700;800&family=Poppins:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className="min-h-screen bg-[#F7F8FC] text-[#0F172A] dark:bg-[#0D0F1B] dark:text-[#FEFEFF] font-sans antialiased selection:bg-[#968BFF]/30 selection:text-[#0F172A] dark:selection:text-[#FEFEFF] transition-colors duration-300">
        <ThemeProvider>
          <div className="relative min-h-screen flex flex-col bg-[#F7F8FC] dark:bg-[#0D0F1B] transition-colors duration-300">
            {/* Codia Logo Atmospheric Ambient Glow Mesh */}
            <div
              aria-hidden="true"
              className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(circle_at_50%_0%,rgba(150,139,255,0.14)_0%,rgba(95,132,255,0.06)_50%,transparent_70%)] dark:bg-[radial-gradient(circle_at_50%_0%,rgba(150,139,255,0.22)_0%,rgba(95,132,255,0.10)_50%,transparent_70%)]"
            />
            <HolidayOverlay />
            {children}
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
