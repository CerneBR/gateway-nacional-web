'use client';

import React from 'react';
import Link from 'next/link';
import {
  Menu,
  Database,
  CreditCard,
  Truck,
  FileCode,
  Scale,
  Activity,
  Globe,
  Server,
} from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';

export function MobileNav() {
  const [open, setOpen] = React.useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/5 md:hidden"
          >
            <Menu className="h-6 w-6" />
          </Button>
        }
      />
      <SheetContent
        side="right"
        className="w-[300px] border-white/5 bg-[#050505] p-6"
      >
        <SheetHeader className="mb-8">
          <SheetTitle className="text-left font-bold tracking-tighter text-white">
            MENU
          </SheetTitle>
        </SheetHeader>

        <nav className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className="text-muted-foreground hover:text-primary text-sm font-medium transition-colors"
            >
              Home
            </Link>
            <Link
              href="/docs"
              onClick={() => setOpen(false)}
              className="text-muted-foreground hover:text-primary text-sm font-medium transition-colors"
            >
              Documentação
            </Link>
            <Link
              href="/apoie"
              onClick={() => setOpen(false)}
              className="text-muted-foreground hover:text-primary text-sm font-medium transition-colors"
            >
              Apoie
            </Link>
          </div>

          <div className="border-t border-white/5 pt-6">
            <div className="text-muted-foreground mb-4 text-[10px] font-bold tracking-widest uppercase">
              API Reference
            </div>
            <div className="grid grid-cols-1 gap-2">
              {[
                { name: 'Cadastral', icon: Database, href: '/docs' },
                { name: 'Financeiro', icon: CreditCard, href: '/docs' },
                { name: 'Veicular', icon: Truck, href: '/docs' },
                { name: 'Deploy', icon: Server, href: '/docs' },
              ].map((item, i) => (
                <Link
                  key={i}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-lg p-2 text-sm text-white/70 hover:bg-white/5"
                >
                  <item.icon className="text-primary h-4 w-4" />
                  {item.name}
                </Link>
              ))}
            </div>
          </div>

          <Button
            className="bg-primary mt-4 w-full font-bold text-black"
            onClick={() => setOpen(false)}
          >
            Dashboard
          </Button>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
