'use client';

import React, { useState } from 'react';
import { Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Footer } from '@/components/Footer';
import { domains, endpoints } from './data';
import { DocsSidebar } from './_components/DocsSidebar';
import { EndpointCard } from './_components/EndpointCard';
import { ErrorHandlingSection } from './_components/ErrorHandlingSection';
import { SelfHostSection } from './_components/SelfHostSection';

export default function DocsPage() {
  const [selectedDomain, setSelectedDomain] = useState('cadastral');

  React.useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [selectedDomain]);

  const filteredEndpoints = endpoints[selectedDomain as keyof typeof endpoints];

  return (
    <div className="bg-background flex min-h-screen pt-20">
      <div className="bg-noise pointer-events-none fixed inset-0 z-[120] opacity-[0.03]" />

      <DocsSidebar
        selectedDomain={selectedDomain}
        onDomainChange={setSelectedDomain}
      />

      <main className="flex-1 overflow-x-hidden p-6 sm:p-10 lg:ml-72 lg:p-16">
        <div className="mx-auto max-w-6xl">
          {/* Quick Nav — Mobile */}
          <div className="no-scrollbar mb-8 flex gap-2 overflow-x-auto border-b border-white/5 pb-6 lg:hidden">
            {domains.map((d) => (
              <Button
                key={d.id}
                variant="ghost"
                size="sm"
                onClick={() => setSelectedDomain(d.id)}
                className={`h-8 rounded-full px-4 text-[10px] whitespace-nowrap ${
                  selectedDomain === d.id
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground'
                }`}
              >
                {d.name}
              </Button>
            ))}
          </div>

          {selectedDomain === 'deploy' ? (
            <SelfHostSection />
          ) : (
            <>
              <header className="mb-12 lg:mb-16">
                <div className="text-primary mb-4 flex items-center gap-2 sm:mb-6">
                  <Zap className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span className="font-mono text-[10px] font-bold tracking-widest uppercase sm:text-xs">
                    Protocolo de Resiliência Ativo
                  </span>
                </div>
                <h1 className="mb-4 text-3xl leading-[1.1] font-bold tracking-tight capitalize sm:mb-6 sm:text-5xl">
                  {selectedDomain}{' '}
                  <span className="text-muted-foreground">Endpoints</span>
                </h1>
                <p className="text-muted-foreground max-w-3xl text-base leading-relaxed sm:text-xl">
                  Documentação detalhada para o domínio {selectedDomain}.
                  Projetado para redundância extrema.
                </p>
              </header>

              <div className="space-y-24 sm:space-y-32">
                {filteredEndpoints?.map((endpoint, i) => (
                  <EndpointCard key={i} endpoint={endpoint} />
                ))}
              </div>

              <ErrorHandlingSection />
            </>
          )}
        </div>
        <Footer />
      </main>
    </div>
  );
}
