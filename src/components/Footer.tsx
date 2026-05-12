'use client';

import React from 'react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Cpu, Heart } from 'lucide-react';
import { Github } from '@/components/icons/Github';

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-white/5 bg-[#050505] py-16 sm:py-20">
      {/* Background decoration */}
      <div className="bg-primary/5 absolute right-0 bottom-0 -mr-32 -mb-32 h-64 w-64 rounded-full blur-[120px]" />

      <div className="relative z-10 container mx-auto px-4">
        <div className="mb-16 grid grid-cols-1 gap-12 sm:gap-16 md:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Branding */}
          <div className="lg:col-span-2">
            <div className="mb-6 flex items-center gap-2">
              <div className="bg-primary/10 border-primary/20 flex h-8 w-8 items-center justify-center rounded-lg border">
                <Cpu className="text-primary h-4 w-4" />
              </div>
              <span className="text-xl font-bold tracking-tighter text-white">
                CERNE
              </span>
            </div>
            <h3 className="mb-4 text-lg font-bold text-white">
              A infraestrutura definitiva para dados nacionais.
            </h3>
            <p className="text-muted-foreground mb-6 max-w-sm text-sm leading-relaxed">
              Gateway Nacional de APIs com tolerância zero a latência para
              infraestruturas self-host. Mapeando o Brasil em uma única
              interface resiliente.
            </p>
            <div className="flex items-center gap-4">
              <Badge
                variant="outline"
                className="text-muted-foreground rounded-full border-white/10 bg-white/5 px-3 py-1 font-mono text-[10px]"
              >
                LICENSE: MIT / OPEN SOURCE
              </Badge>
            </div>
          </div>

          {/* Column 2: Ecosystem */}
          <div>
            <h4 className="mb-6 text-sm font-bold tracking-widest text-white uppercase">
              Ecossistema
            </h4>
            <ul className="space-y-4">
              <li>
                <Link
                  href="/docs"
                  className="text-muted-foreground hover:text-primary text-sm transition-colors"
                >
                  Cadastral (CEP/CNPJ)
                </Link>
              </li>
              <li>
                <Link
                  href="/docs"
                  className="text-muted-foreground hover:text-primary text-sm transition-colors"
                >
                  Financeiro (Taxas)
                </Link>
              </li>
              <li>
                <Link
                  href="/docs"
                  className="text-muted-foreground hover:text-primary text-sm transition-colors"
                >
                  Veicular (FIPE)
                </Link>
              </li>
              <li>
                <Link
                  href="/docs"
                  className="text-muted-foreground hover:text-primary text-sm transition-colors"
                >
                  Guia de Deploy
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Community */}
          <div>
            <h4 className="mb-6 text-sm font-bold tracking-widest text-white uppercase">
              Comunidade
            </h4>
            <ul className="space-y-4">
              <li>
                <a
                  href="https://github.com/Jovinull/gateway-nacional"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-primary flex items-center gap-2 text-sm transition-colors"
                >
                  <Github className="h-4 w-4" /> GitHub Repository
                </a>
              </li>
              <li>
                <Link
                  href="/apoie"
                  className="text-muted-foreground hover:text-primary text-sm transition-colors"
                >
                  Apoie o Projeto
                </Link>
              </li>
              <li>
                <Link
                  href="/apoie"
                  className="text-muted-foreground hover:text-primary text-sm transition-colors"
                >
                  Relatar Bug
                </Link>
              </li>
              <li>
                <Link
                  href="/apoie"
                  className="text-muted-foreground hover:text-primary flex items-center gap-2 text-sm transition-colors"
                >
                  Contribuir{' '}
                  <Heart className="h-3 w-3 fill-red-500 text-red-500" />
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-6 border-t border-white/5 pt-8 sm:flex-row">
          <div className="text-muted-foreground font-mono text-xs">
            © {new Date().getFullYear()} CerneBR. Unificando o acesso a dados no
            Brasil.
          </div>
          <div className="text-muted-foreground flex flex-wrap justify-center gap-4 font-mono text-[10px] tracking-widest uppercase sm:gap-6">
            <span className="flex items-center gap-1.5">
              <div className="bg-primary h-1 w-1 rounded-full" /> Powered by
              Virtual Threads
            </span>
            <span className="flex items-center gap-1.5">
              <div className="bg-primary h-1 w-1 rounded-full" /> Refresh-Ahead
              Cache
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
