"use client";

import React from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Cpu, Heart } from "lucide-react";
import { Github } from "@/components/icons/Github";

export function Footer() {
  return (
    <footer className="border-t border-white/5 py-16 sm:py-20 bg-[#050505] relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute bottom-0 right-0 w-64 h-64 bg-primary/5 blur-[120px] rounded-full -mb-32 -mr-32" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 sm:gap-16 mb-16">
          {/* Column 1: Branding */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
                <Cpu className="w-4 h-4 text-primary" />
              </div>
              <span className="text-xl font-bold tracking-tighter text-white">CERNE</span>
            </div>
            <h3 className="text-lg font-bold text-white mb-4">
              A infraestrutura definitiva para dados nacionais.
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-sm mb-6">
              Gateway Nacional de APIs com tolerância zero a latência para infraestruturas self-host. 
              Mapeando o Brasil em uma única interface resiliente.
            </p>
            <div className="flex items-center gap-4">
               <Badge variant="outline" className="border-white/10 text-muted-foreground bg-white/5 px-3 py-1 rounded-full text-[10px] font-mono">
                  LICENSE: MIT / OPEN SOURCE
               </Badge>
            </div>
          </div>

          {/* Column 2: Ecosystem */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-widest mb-6">Ecossistema</h4>
            <ul className="space-y-4">
              <li><Link href="/docs" className="text-sm text-muted-foreground hover:text-primary transition-colors">Cadastral (CEP/CNPJ)</Link></li>
              <li><Link href="/docs" className="text-sm text-muted-foreground hover:text-primary transition-colors">Financeiro (Taxas)</Link></li>
              <li><Link href="/docs" className="text-sm text-muted-foreground hover:text-primary transition-colors">Veicular (FIPE)</Link></li>
              <li><Link href="/docs" className="text-sm text-muted-foreground hover:text-primary transition-colors">Guia de Deploy</Link></li>
            </ul>
          </div>

          {/* Column 3: Community */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-widest mb-6">Comunidade</h4>
            <ul className="space-y-4">
              <li>
                <a href="https://github.com/Jovinull/gateway-nacional" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                  <Github className="w-4 h-4" /> GitHub Repository
                </a>
              </li>
              <li><Link href="/apoie" className="text-sm text-muted-foreground hover:text-primary transition-colors">Apoie o Projeto</Link></li>
              <li><Link href="/apoie" className="text-sm text-muted-foreground hover:text-primary transition-colors">Relatar Bug</Link></li>
              <li><Link href="/apoie" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                Contribuir <Heart className="w-3 h-3 text-red-500 fill-red-500" />
              </Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/5 pt-8 flex flex-col sm:flex-row justify-between items-center gap-6">
          <div className="text-xs text-muted-foreground font-mono">
            © {new Date().getFullYear()} CerneBR. Unificando o acesso a dados no Brasil.
          </div>
          <div className="flex flex-wrap justify-center gap-4 sm:gap-6 text-[10px] text-muted-foreground font-mono uppercase tracking-widest">
            <span className="flex items-center gap-1.5"><div className="w-1 h-1 rounded-full bg-primary" /> Powered by Virtual Threads</span>
            <span className="flex items-center gap-1.5"><div className="w-1 h-1 rounded-full bg-primary" /> Refresh-Ahead Cache</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
