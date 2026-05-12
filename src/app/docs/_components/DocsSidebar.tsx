'use client';

import { useState } from 'react';
import { Search, Server } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { domains, endpoints } from '../data';

interface Props {
  selectedDomain: string;
  onDomainChange: (domain: string) => void;
}

export function DocsSidebar({ selectedDomain, onDomainChange }: Props) {
  const [searchQuery, setSearchQuery] = useState('');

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
    <aside className="no-scrollbar fixed z-10 hidden h-full w-72 overflow-y-auto border-r border-white/5 bg-black/20 lg:block">
      <div className="p-6">
        <div className="relative mb-8">
          <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
          <Input
            placeholder="Pesquisar manual..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="focus:ring-primary/20 h-9 border-white/10 bg-white/5 pl-9 text-xs"
          />
        </div>

        <nav className="space-y-6">
          {searchQuery ? (
            <div>
              <div className="text-primary mb-4 px-2 text-[10px] font-bold tracking-[0.2em] uppercase">
                Resultados da Busca
              </div>
              <div className="space-y-2">
                {searchResults.length > 0 ? (
                  searchResults.map((e, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        onDomainChange(e.domainId);
                        setSearchQuery('');
                      }}
                      className="hover:border-primary/30 group w-full rounded-xl border border-white/5 bg-white/[0.02] p-3 text-left transition-all"
                    >
                      <div className="group-hover:text-primary mb-1 text-[10px] font-bold text-white transition-colors">
                        {e.title}
                      </div>
                      <div className="text-muted-foreground truncate font-mono text-[9px]">
                        {e.path}
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="text-muted-foreground px-2 text-xs italic">
                    Nenhum endpoint encontrado.
                  </div>
                )}
              </div>
            </div>
          ) : (
            <>
              <div>
                <div className="text-muted-foreground mb-4 px-2 text-[10px] font-bold tracking-[0.2em] uppercase">
                  Arquitetura & Deploy
                </div>
                <button
                  onClick={() => onDomainChange('deploy')}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all ${
                    selectedDomain === 'deploy'
                      ? 'bg-primary/10 text-primary font-bold'
                      : 'text-muted-foreground hover:bg-white/5'
                  }`}
                >
                  <Server className="h-4 w-4" />
                  Self-Host Guide
                </button>
              </div>

              <div>
                <div className="text-muted-foreground mb-4 px-2 text-[10px] font-bold tracking-[0.2em] uppercase">
                  API Reference
                </div>
                <div className="space-y-1">
                  {domains
                    .filter((d) => d.id !== 'deploy')
                    .map((domain) => (
                      <button
                        key={domain.id}
                        onClick={() => onDomainChange(domain.id)}
                        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all ${
                          selectedDomain === domain.id
                            ? 'bg-primary/10 text-primary font-bold'
                            : 'text-muted-foreground hover:bg-white/5'
                        }`}
                      >
                        <domain.icon className={`h-4 w-4 ${domain.color}`} />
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
