"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { 
  Zap, 
  ShieldCheck, 
  Cpu, 
  Globe, 
  Terminal, 
  Code2, 
  Layers, 
  Activity,
  ArrowRight,
  CheckCircle2,
  Copy
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Home() {
  const codeExamples = {
    curl: `curl -X GET "https://api.cernebr.dev.br/v1/cep/01001000" \\
  -H "Authorization: Bearer YOUR_TOKEN"`,
    ts: `import { Cerne } from "@cernebr/sdk";

const cerne = new Cerne("YOUR_TOKEN");
const data = await cerne.cadastral.getCEP("01001000");`,
    python: `from cerne import Cerne

client = Cerne("YOUR_TOKEN")
data = client.cadastral.get_cep("01001000")`
  };

  return (
    <div className="flex flex-col min-h-screen bg-background bg-grid selection:bg-primary/30 overflow-x-hidden">
      <div className="fixed inset-0 bg-noise z-50 pointer-events-none" />
      
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Badge variant="outline" className="mb-4 border-primary/20 text-primary bg-primary/5 px-4 py-1 rounded-full text-[10px] sm:text-xs font-mono">
                ENGINE V1.0 • HEDGED REQUESTS ACTIVE
              </Badge>
              <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tighter mb-6 bg-clip-text text-transparent bg-gradient-to-b from-white to-white/40 leading-[1.1]">
                Latência Zero. <br />
                <span className="text-primary text-glow">Resiliência Absoluta.</span>
              </h1>
              <p className="text-base sm:text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed px-4">
                A infraestrutura de dados definitiva para o Brasil. Unificando CEP, CNPJ, FIPE e mais em uma única API com failover em submilissegundos.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 px-6">
                <Button size="lg" className="w-full sm:w-auto h-12 px-8 text-base font-bold bg-primary text-primary-foreground hover:scale-105 transition-transform">
                  Começar Agora <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
                <Button size="lg" variant="outline" className="w-full sm:w-auto h-12 px-8 text-base font-bold border-white/10 hover:bg-white/5">
                  Ver Documentação
                </Button>
              </div>
            </motion.div>
          </div>

          {/* Interactive Terminal Mock */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="mt-20 max-w-3xl mx-auto px-4"
          >
            <div className="rounded-xl border border-white/10 bg-black/60 backdrop-blur-xl shadow-2xl overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2 border-b border-white/5 bg-white/5">
                <div className="flex gap-1.5">
                  <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-red-500/20" />
                  <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-yellow-500/20" />
                  <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-green-500/20" />
                </div>
                <div className="text-[9px] sm:text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
                  Performance Monitor
                </div>
              </div>
              <div className="p-4 sm:p-6 font-mono text-xs sm:text-sm leading-relaxed overflow-x-auto">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-primary">❯</span>
                  <span className="text-white">GET /v1/veicular/fipe/001234-5</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-[10px] sm:text-xs">
                  <span className="text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded">200 OK</span>
                  <span className="text-muted-foreground">34ms</span>
                  <span className="text-blue-400 whitespace-nowrap">Source: Cache (Soft TTL)</span>
                </div>
                <div className="mt-4 text-muted-foreground italic text-[10px] sm:text-xs">
                  {"// Hedged Request: Racing 3 providers... Winner: FipeAPI (21ms)"}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Bento Grid Features */}
      <section className="py-24 border-t border-white/5 relative">
        <div className="container mx-auto px-4">
          <div className="mb-16 text-center md:text-left">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tighter mb-4">Arquitetura de Guerra</h2>
            <p className="text-muted-foreground max-w-xl">Construído para quem não pode falhar. Nossa pilha é otimizada para consistência e velocidade.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 md:auto-rows-[240px]">
            {/* Feature 1: Hedged Requests */}
            <Card className="md:col-span-2 md:row-span-2 bg-card border-white/5 hover:border-primary/20 transition-colors group overflow-hidden">
              <CardContent className="p-6 sm:p-8 h-full flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-6 text-primary group-hover:scale-110 transition-transform">
                    <Zap className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold mb-4">Hedged Requests</h3>
                  <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                    Não esperamos pelo provedor mais lento. Disparamos múltiplas consultas simultâneas e entregamos a resposta do primeiro que chegar. Latência da cauda (P99) reduzida em até 80%.
                  </p>
                </div>
                <div className="mt-8 flex flex-wrap gap-2">
                  <Badge variant="secondary" className="bg-white/5 text-[9px] sm:text-[10px]">P99 OPTIMIZED</Badge>
                  <Badge variant="secondary" className="bg-white/5 text-[9px] sm:text-[10px]">RACING PROVIDERS</Badge>
                </div>
              </CardContent>
            </Card>

            {/* Feature 2: Cache SWR */}
            <Card className="bg-card border-white/5 hover:border-primary/20 transition-colors">
              <CardContent className="p-6 h-full flex flex-col">
                <Cpu className="w-5 h-5 text-primary mb-4" />
                <h3 className="text-lg font-bold mb-2">Soft/Hard TTL</h3>
                <p className="text-sm text-muted-foreground">Stale-While-Revalidate agressivo. Dados prontos antes mesmo do pedido.</p>
              </CardContent>
            </Card>

            {/* Feature 3: Multi-Provider */}
            <Card className="bg-card border-white/5 hover:border-primary/20 transition-colors">
              <CardContent className="p-6 h-full flex flex-col">
                <Layers className="w-5 h-5 text-primary mb-4" />
                <h3 className="text-lg font-bold mb-2">Fallback Infinito</h3>
                <p className="text-sm text-muted-foreground">Integração com 10+ provedores. Se um cai, o Cerne nem sente.</p>
              </CardContent>
            </Card>

            {/* Feature 4: Global Infra */}
            <Card className="md:col-span-2 bg-card border-white/5 hover:border-primary/20 transition-colors relative overflow-hidden group">
              <CardContent className="p-6 sm:p-8 h-full flex items-center gap-8">
                <div className="flex-1">
                  <h3 className="text-xl font-bold mb-2">Infraestrutura Nacional</h3>
                  <p className="text-sm text-muted-foreground">Operamos perto dos dados. Menos saltos, mais velocidade para aplicações BR.</p>
                </div>
                <div className="hidden lg:block opacity-20 group-hover:opacity-40 transition-opacity">
                  <Globe className="w-24 h-24 sm:w-32 sm:h-32" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Developer Experience Section */}
      <section className="py-24 border-t border-white/5 bg-black/20">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tighter mb-6">Developer First, <br />Sempre.</h2>
                <div className="space-y-4 sm:space-y-6">
                  {[
                    "Documentação Swagger nativa e atualizada.",
                    "SDKs oficiais para TS, Go e Python.",
                    "Dashboard em tempo real para monitorar latência.",
                    "Logs detalhados de cada Hedged Request."
                  ].map((item, i) => (
                    <div key={i} className="flex items-start gap-3 text-sm sm:text-base text-muted-foreground">
                      <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-10">
                  <Button variant="link" className="text-primary p-0 h-auto font-bold text-base sm:text-lg hover:no-underline">
                    Explorar APIs disponíveis <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </div>
              </div>

              <div className="relative">
                <div className="absolute -inset-1 bg-gradient-to-r from-primary/50 to-blue-500/50 rounded-2xl blur opacity-20" />
                <Card className="relative bg-[#0d0d0d] border-white/10 overflow-hidden">
                  <Tabs defaultValue="curl" className="w-full">
                    <div className="px-4 pt-4 flex items-center justify-between border-b border-white/5">
                      <TabsList className="bg-transparent border-none p-0 gap-4 overflow-x-auto">
                        <TabsTrigger value="curl" className="data-[state=active]:bg-transparent data-[state=active]:text-primary border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-0 pb-2 text-xs">cURL</TabsTrigger>
                        <TabsTrigger value="ts" className="data-[state=active]:bg-transparent data-[state=active]:text-primary border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-0 pb-2 text-xs">TypeScript</TabsTrigger>
                        <TabsTrigger value="python" className="data-[state=active]:bg-transparent data-[state=active]:text-primary border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-0 pb-2 text-xs">Python</TabsTrigger>
                      </TabsList>
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-white shrink-0">
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                    <CardContent className="p-0 font-mono text-xs sm:text-sm">
                      <TabsContent value="curl" className="p-4 sm:p-6 m-0">
                        <pre className="text-emerald-400 overflow-x-auto"><code>{codeExamples.curl}</code></pre>
                      </TabsContent>
                      <TabsContent value="ts" className="p-4 sm:p-6 m-0">
                        <pre className="text-emerald-400 overflow-x-auto"><code>{codeExamples.ts}</code></pre>
                      </TabsContent>
                      <TabsContent value="python" className="p-4 sm:p-6 m-0">
                        <pre className="text-emerald-400 overflow-x-auto"><code>{codeExamples.python}</code></pre>
                      </TabsContent>
                    </CardContent>
                  </Tabs>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Domain Grid */}
      <section className="py-24 border-t border-white/5">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tighter">Domínios Suportados</h2>
            <p className="text-sm sm:text-base text-muted-foreground mt-2">Cobertura completa para sua aplicação.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: Terminal, name: "Cadastral", desc: "CEP, CPF, CNPJ" },
              { icon: Zap, name: "Financeiro", desc: "Taxas, Câmbio, PIX" },
              { icon: ShieldCheck, name: "Jurídico", desc: "Processos, Tribunais" },
              { icon: ShieldCheck, name: "Fiscal", desc: "NFe, CNDs" },
              { icon: Activity, name: "Saúde", desc: "CNS, CRM, ANS" },
              { icon: Globe, name: "Veicular", desc: "FIPE, Placas, Renavam" },
              { icon: Code2, name: "Insights", desc: "Data Analysis" },
              { icon: Code2, name: "Operacional", desc: "Health & Ops" },
            ].map((domain, i) => (
              <div key={i} className="p-6 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] transition-colors group cursor-pointer">
                <domain.icon className="w-6 h-6 text-primary mb-4 group-hover:scale-110 transition-transform" />
                <h4 className="font-bold text-white mb-1">{domain.name}</h4>
                <p className="text-xs text-muted-foreground">{domain.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 border-t border-white/5">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto p-8 sm:p-12 rounded-3xl bg-gradient-to-b from-primary/10 to-transparent border border-primary/20 text-center">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tighter mb-6">Pronto para acelerar?</h2>
            <p className="text-muted-foreground mb-10 text-base sm:text-lg">Junte-se a centenas de desenvolvedores que já utilizam o Cerne para escalar no Brasil.</p>
            <Button size="lg" className="w-full sm:w-auto h-14 px-10 text-lg font-bold bg-primary text-primary-foreground">
              Criar Conta Gratuita
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
