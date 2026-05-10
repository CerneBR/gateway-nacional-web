import type { Metadata, Viewport } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import "./globals.css";
import StructuredData from "@/components/StructuredData";
import { Button } from "@/components/ui/button";
import { MobileNav } from "@/components/MobileNav";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#050505",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: "Cerne | Gateway Nacional de APIs (Self-Host)",
    template: "%s | Cerne",
  },
  description: "Latência zero, Hedged Requests e resiliência extrema para consultas de CEP, CNPJ e FIPE. A infraestrutura de dados definitiva para o Brasil.",
  metadataBase: new URL("http://cernebr.dev.br/"),
  openGraph: {
    title: "Cerne | Gateway Nacional de APIs (Self-Host)",
    description: "Latência zero, Hedged Requests e resiliência extrema para o Brasil.",
    url: "http://cernebr.dev.br/",
    siteName: "Cerne API Gateway",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Cerne API Gateway - Resiliência Extrema",
      }
    ],
    locale: "pt_BR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Cerne | Gateway Nacional de APIs (Self-Host)",
    description: "Infraestrutura nacional de APIs ultra-resilientes.",
    images: ["/og-image.png"],
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} font-sans scroll-smooth dark`}>
      <head>
        <StructuredData />
      </head>
      <body className="bg-background text-foreground antialiased min-h-screen flex flex-col selection:bg-primary/30">
        <header className="fixed top-0 z-[110] w-full border-b border-white/5 bg-black/50 backdrop-blur-xl">
          <nav className="container mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Image 
                src="/icon.png" 
                alt="Logo Cerne" 
                width={28} 
                height={28} 
                className="rounded-lg shadow-2xl shadow-primary/20"
              />
              <div className="text-xl font-bold tracking-tighter text-white">
                CERNE
              </div>
            </div>
            <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
              <Link href="/" className="hover:text-primary transition-colors">Home</Link>
              <Link href="/docs" className="hover:text-primary transition-colors">Docs</Link>
              <Link href="/apoie" className="hover:text-primary transition-colors">Apoie</Link>
              <Button size="sm" className="bg-primary text-primary-foreground font-bold">Dashboard</Button>
            </div>
            <MobileNav />
          </nav>
        </header>
        <main className="flex-grow">
          {children}
        </main>
        <footer className="border-t border-white/5 py-12 bg-black/50">
          <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} CerneBR. Todos os direitos reservados.
            </div>
            <div className="flex gap-6 text-xs text-muted-foreground font-mono">
              <a href="#" className="hover:text-white transition-colors uppercase tracking-widest">Status: Online</a>
              <a href="#" className="hover:text-white transition-colors uppercase tracking-widest">Privacy</a>
              <a href="#" className="hover:text-white transition-colors uppercase tracking-widest">Terms</a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
