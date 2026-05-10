"use client";

import React from "react";
import Link from "next/link";
import { Menu, Database, CreditCard, Truck, FileCode, Scale, Activity, Globe, Server } from "lucide-react";
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle, 
  SheetTrigger 
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

export function MobileNav() {
  const [open, setOpen] = React.useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button variant="ghost" size="icon" className="md:hidden text-white hover:bg-white/5">
            <Menu className="w-6 h-6" />
          </Button>
        }
      />
      <SheetContent side="right" className="bg-[#050505] border-white/5 p-6 w-[300px]">
        <SheetHeader className="mb-8">
          <SheetTitle className="text-white font-bold tracking-tighter text-left">MENU</SheetTitle>
        </SheetHeader>
        
        <nav className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <Link href="/" onClick={() => setOpen(false)} className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Home</Link>
            <Link href="/docs" onClick={() => setOpen(false)} className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Documentação</Link>
            <Link href="/apoie" onClick={() => setOpen(false)} className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Apoie</Link>
          </div>
          
          <div className="border-t border-white/5 pt-6">
            <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-4">API Reference</div>
            <div className="grid grid-cols-1 gap-2">
               {[
                { name: "Cadastral", icon: Database, href: "/docs" },
                { name: "Financeiro", icon: CreditCard, href: "/docs" },
                { name: "Veicular", icon: Truck, href: "/docs" },
                { name: "Deploy", icon: Server, href: "/docs" }
               ].map((item, i) => (
                 <Link key={i} href={item.href} onClick={() => setOpen(false)} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 text-sm text-white/70">
                    <item.icon className="w-4 h-4 text-primary" />
                    {item.name}
                 </Link>
               ))}
            </div>
          </div>
          
          <Button className="w-full bg-primary text-black font-bold mt-4" onClick={() => setOpen(false)}>Dashboard</Button>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
