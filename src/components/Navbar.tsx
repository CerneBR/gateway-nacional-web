"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MobileNav } from "@/components/MobileNav";
import { Badge } from "@/components/ui/badge";
import { ExternalLink } from "lucide-react";
import { Github } from "@/components/icons/Github";

export function Navbar() {
  const pathname = usePathname();

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Documentação", href: "/docs" },
    { name: "Apoie o Projeto", href: "/apoie" },
  ];

  return (
    <header className="fixed top-0 z-[110] w-full border-b border-white/5 bg-[#050505]/60 backdrop-blur-md">
      <nav className="container mx-auto px-4 h-16 sm:h-20 flex items-center justify-between">
        <div className="flex items-center gap-4 sm:gap-6">
          <Link href="/" className="flex items-center gap-2 group transition-transform hover:scale-[1.02]">
            <Image 
              src="/icon.png" 
              alt="Logo Cerne" 
              width={32} 
              height={32} 
              className="rounded-lg shadow-2xl shadow-primary/20 ring-1 ring-white/10"
            />
            <div className="flex flex-col">
              <div className="text-lg sm:text-xl font-bold tracking-tighter text-white leading-tight">
                CERNE
              </div>
              <div className="text-[9px] font-mono text-primary font-bold tracking-[0.2em] leading-none">
                GATEWAY
              </div>
            </div>
          </Link>
          <Badge variant="outline" className="hidden sm:flex border-primary/20 text-primary bg-primary/5 px-2 py-0 h-5 text-[9px] font-mono uppercase tracking-widest">
            v1.0 Self-Host
          </Badge>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8 lg:gap-10">
          <div className="flex items-center gap-6 lg:gap-8">
            {navLinks.map((link) => (
              <Link 
                key={link.href}
                href={link.href} 
                className={`text-sm font-medium transition-all hover:text-primary ${
                  pathname === link.href ? "text-primary font-bold" : "text-muted-foreground"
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
              className="text-muted-foreground hover:text-white transition-colors"
            >
              <Github className="w-5 h-5" />
            </a>
            <Link 
              href="/docs"
              className={cn(
                buttonVariants({ variant: "default", size: "sm" }),
                "bg-primary text-primary-foreground font-bold rounded-full px-5 h-9 group"
              )}
            >
              Docs <ExternalLink className="ml-2 w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="flex md:hidden items-center gap-2">
           <a 
              href="https://github.com/Jovinull/gateway-nacional" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-white transition-colors mr-2"
            >
              <Github className="w-5 h-5" />
            </a>
            <MobileNav />
        </div>
      </nav>
    </header>
  );
}
