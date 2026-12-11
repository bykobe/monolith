import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { BrandProvider } from '../context/BrandContext';
import './globals.css';

export const metadata: Metadata = {
  title: 'Monolith — Brand Guidelines & Identity Studio',
  description:
    'Interactive brand guidelines, logo stress-tester, WCAG color system, typography playground, 3D logo stage, and studio asset export hub inspired by Symbl.space.',
  openGraph: {
    title: 'Symbl — Brand Guidelines & Identity Studio',
    description:
      'Interactive brand guidelines, logo stress-tester, WCAG color system, typography playground, 3D logo stage, and studio asset export hub inspired by Symbl.space.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700&family=Bricolage+Grotesque:wght@400;500;600;700&family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400&family=Fraunces:opsz,wght@9..144,400;9..144,500&family=JetBrains+Mono:wght@400;500&family=Manrope:wght@400;500;600&family=Outfit:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600&family=Public+Sans:wght@400;500;600&display=swap"
        />
      </head>
      <body>
        <BrandProvider>{children}</BrandProvider>
      </body>
    </html>
  );
}
