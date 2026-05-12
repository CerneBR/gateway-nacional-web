"use client";

import { useState } from "react";
import { Search, Server } from "lucide-react";
import { Input } from "@/components/ui/input";
import { domains, endpoints } from "../data";

interface Props {
  selectedDomain: string;
  onDomainChange: (domain: string) => void;
}

export function DocsSidebar({ selectedDomain, onDomainChange }: Props) {
  const [searchQuery, setSearchQuery] = useState("");

  const allEndpoints = Object.entries(endpoints).flatMap(([domainId, list]) =>
    list.map((e) => ({ ...e, domainId }))
  );

  const searchResults = searchQuery
    ? allEndpoints.filter(
        (e) =>
          e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          e.path.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  return (
    <aside className="w-72 border-r border-white/5 bg-black/20 hidden lg:block fixed h-full z-10 overflow-y-auto no-scrollbar">
      <div className="p-6">
        <div className="relative mb-8">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Pesquisar manual..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-white/5 border-white/10 text-xs h-9 focus:ring-primary/20"
          />
        </div>

        <nav className="space-y-6">
          {searchQuery ? (
            <div>
              <div className="text-[10px] font-bold text-primary uppercase tracking-[0.2em] mb-4 px-2">
                Resultados da Busca
              </div>
              <div className="space-y-2">
                {searchResults.length > 0 ? (
                  searchResults.map((e, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        onDomainChange(e.domainId);
                        setSearchQuery("");
                      }}
                      className="w-full text-left p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:border-primary/30 transition-all group"
                    >
                      <div className="text-[10px] font-bold text-white mb-1 group-hover:text-primary transition-colors">
                        {e.title}
                      </div>
                      <div className="text-[9px] font-mono text-muted-foreground truncate">
                        {e.path}
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="px-2 text-xs text-muted-foreground italic">
                    Nenhum endpoint encontrado.
                  </div>
                )}
              </div>
            </div>
          ) : (
            <>
              <div>
                <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mb-4 px-2">
                  Arquitetura & Deploy
                </div>
                <button
                  onClick={() => onDomainChange("deploy")}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all ${
                    selectedDomain === "deploy"
                      ? "bg-primary/10 text-primary font-bold"
                      : "text-muted-foreground hover:bg-white/5"
                  }`}
                >
                  <Server className="w-4 h-4" />
                  Self-Host Guide
                </button>
              </div>

              <div>
                <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mb-4 px-2">
                  API Reference
                </div>
                <div className="space-y-1">
                  {domains
                    .filter((d) => d.id !== "deploy")
                    .map((domain) => (
                      <button
                        key={domain.id}
                        onClick={() => onDomainChange(domain.id)}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all ${
                          selectedDomain === domain.id
                            ? "bg-primary/10 text-primary font-bold"
                            : "text-muted-foreground hover:bg-white/5"
                        }`}
                      >
                        <domain.icon className={`w-4 h-4 ${domain.color}`} />
                        {domain.name}
                      </button>
                    ))}
                </div>
              </div>
            </>
          )}
        </nav>
      </div>
    </aside>
  );
}
