import type { Metadata, Viewport } from 'next';
import { Space_Grotesk, JetBrains_Mono } from 'next/font/google';
import Image from 'next/image';
import Link from 'next/link';
import './globals.css';
import StructuredData from '@/components/StructuredData';
import { Button } from '@/components/ui/button';
import { MobileNav } from '@/components/MobileNav';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#050505',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: 'Cerne | Gateway Nacional de APIs (Self-Host)',
    template: '%s | Cerne',
  },
  description:
    'Latência zero, Hedged Requests e resiliência extrema para consultas de CEP, CNPJ e FIPE. A infraestrutura de dados definitiva para o Brasil.',
  metadataBase: new URL('https://cernebr.dev.br/'),
  openGraph: {
    title: 'Cerne | Gateway Nacional de APIs (Self-Host)',
    description:
      'Latência zero, Hedged Requests e resiliência extrema para o Brasil.',
    url: 'https://cernebr.dev.br/',
    siteName: 'Cerne API Gateway',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Cerne API Gateway - Resiliência Extrema',
      },
    ],
    locale: 'pt_BR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cerne | Gateway Nacional de APIs (Self-Host)',
    description: 'Infraestrutura nacional de APIs ultra-resilientes.',
    images: ['/og-image.png'],
  },
};

import { Navbar } from '@/components/Navbar';
import { ConditionalFooter } from '@/components/ConditionalFooter';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} dark scroll-smooth font-sans`}
    >
      <head>
        <StructuredData />
      </head>
      <body className="bg-background text-foreground selection:bg-primary/30 flex min-h-screen flex-col antialiased">
        <Navbar />
        <main className="flex-grow">{children}</main>
        <ConditionalFooter />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
