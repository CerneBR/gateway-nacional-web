'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { MobileNav } from '@/components/MobileNav';
import { Badge } from '@/components/ui/badge';
import { ExternalLink } from 'lucide-react';
import { Github } from '@/components/icons/Github';

export function Navbar() {
  const pathname = usePathname();

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Documentação', href: '/docs' },
    { name: 'Apoie o Projeto', href: '/apoie' },
  ];

  return (
    <header className="fixed top-0 z-[110] w-full border-b border-white/5 bg-[#050505]/60 backdrop-blur-md">
      <nav className="container mx-auto flex h-16 items-center justify-between px-4 sm:h-20">
        <div className="flex items-center gap-4 sm:gap-6">
          <Link
            href="/"
            className="group flex items-center gap-2 transition-transform hover:scale-[1.02]"
          >
            <Image
              src="/icon.png"
              alt="Logo Cerne"
              width={32}
              height={32}
              className="shadow-primary/20 rounded-lg shadow-2xl ring-1 ring-white/10"
            />
            <div className="flex flex-col">
              <div className="text-lg leading-tight font-bold tracking-tighter text-white sm:text-xl">
                CERNE
              </div>
              <div className="text-primary font-mono text-[9px] leading-none font-bold tracking-[0.2em]">
                GATEWAY
              </div>
            </div>
          </Link>
          <Badge
            variant="outline"
            className="border-primary/20 text-primary bg-primary/5 hidden h-5 px-2 py-0 font-mono text-[9px] tracking-widest uppercase sm:flex"
          >
            v1.0 Self-Host
          </Badge>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 md:flex lg:gap-10">
          <div className="flex items-center gap-6 lg:gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`hover:text-primary text-sm font-medium transition-all ${
                  pathname === link.href
                    ? 'text-primary font-bold'
                    : 'text-muted-foreground'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-4 border-l border-white/10 pl-6 lg:pl-8">
            <a
              href="https://github.com/Jovinull/gateway-nacional"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground transition-colors hover:text-white"
            >
              <Github className="h-5 w-5" />
            </a>
            <Link
              href="/docs"
              className={cn(
                buttonVariants({ variant: 'default', size: 'sm' }),
                'bg-primary text-primary-foreground group h-9 rounded-full px-5 font-bold'
              )}
            >
              Docs{' '}
              <ExternalLink className="ml-2 h-3 w-3 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="flex items-center gap-2 md:hidden">
          <a
            href="https://github.com/Jovinull/gateway-nacional"
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground mr-2 transition-colors hover:text-white"
          >
            <Github className="h-5 w-5" />
          </a>
          <MobileNav />
        </div>
      </nav>
    </header>
  );
}
