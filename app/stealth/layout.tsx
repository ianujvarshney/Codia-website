import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Security & Privacy Architecture | Codia AI',
  robots: {
    index: false,
    follow: false,
  },
};

export default function StealthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
