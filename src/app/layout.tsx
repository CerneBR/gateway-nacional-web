import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import Image from "next/image";
import "./globals.css";
import StructuredData from "@/components/StructuredData";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: "Gateway Nacional | Performance Extrema em APIs",
    template: "%s | Gateway Nacional",
  },
  description: "A infraestrutura de dados definitiva para o Brasil. APIs ultra-rápidas, seguras e confiáveis para desenvolvedores e empresas.",
  keywords: ["gateway nacional", "api brasil", "performance extrema", "dados governamentais", "infraestrutura tech"],
  authors: [{ name: "CerneBR" }],
  creator: "CerneBR",
  publisher: "CerneBR",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL("http://cernebr.dev.br/"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Gateway Nacional | Performance Extrema em APIs",
    description: "A infraestrutura de dados definitiva para o Brasil. APIs ultra-rápidas, seguras e confiáveis.",
    url: "http://cernebr.dev.br/",
    siteName: "Gateway Nacional",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Gateway Nacional - Performance Extrema",
      },
    ],
    locale: "pt_BR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Gateway Nacional | Performance Extrema em APIs",
    description: "A infraestrutura de dados definitiva para o Brasil.",
    images: ["/og-image.png"],
    creator: "@cernebr",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${outfit.variable} font-sans scroll-smooth`}>
      <head>
        <StructuredData />
      </head>
      <body className="bg-[#0a0a0a] text-[#ededed] antialiased min-h-screen flex flex-col selection:bg-emerald-500/30">
        <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-black/50 backdrop-blur-xl">
          <nav className="container mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Image 
                src="/icon.png" 
                alt="Logo CerneBR" 
                width={32} 
                height={32} 
                className="rounded-lg"
              />
              <div className="text-xl font-bold tracking-tighter text-white">
                GATEWAY<span className="text-emerald-500">NACIONAL</span>
              </div>
            </div>
            {/* Navigation links will go here */}
          </nav>
        </header>
        <main className="flex-grow">
          {children}
        </main>
        <footer className="border-t border-white/5 py-12 bg-black">
          <div className="container mx-auto px-4 text-center text-sm text-gray-500">
            © {new Date().getFullYear()} CerneBR. Todos os direitos reservados.
          </div>
        </footer>
      </body>
    </html>
  );
}
