"use client";

import React, { useState } from "react";
import { 
  Search, 
  ChevronRight, 
  FileCode, 
  Database, 
  Shield, 
  CreditCard, 
  Truck, 
  Activity, 
  Globe, 
  Scale,
  Copy,
  Terminal,
  BookOpen,
  Server,
  Zap,
  RefreshCw,
  AlertTriangle,
  Info
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const domains = [
  { id: "cadastral", name: "Cadastral", icon: Database, color: "text-blue-400" },
  { id: "financeiro", name: "Financeiro", icon: CreditCard, color: "text-emerald-400" },
  { id: "veicular", name: "Veicular", icon: Truck, color: "text-orange-400" },
  { id: "fiscal", name: "Fiscal", icon: FileCode, color: "text-purple-400" },
  { id: "juridico", name: "Jurídico", icon: Scale, color: "text-red-400" },
  { id: "saude", name: "Saúde", icon: Activity, color: "text-pink-400" },
  { id: "operacional", name: "Operacional", icon: Globe, color: "text-cyan-400" },
  { id: "deploy", name: "Self-Host Deploy", icon: Server, color: "text-yellow-400" },
];

const endpoints = {
  cadastral: [
    {
      method: "GET",
      path: "/v1/cadastral/cep/{cep}",
      strategy: "Hedged Request",
      cache: "SWR (Soft: 6h / Hard: 24h)",
      providers: ["BrasilAPI", "ViaCEP", "Correios"],
      description: "Consulta de endereços completos com corrida de provedores. Se o provedor principal demorar > 150ms, os secundários são acionados simultaneamente.",
      params: [
        { name: "cep", type: "string", description: "O CEP a ser consultado (8 dígitos)." }
      ],
      headers: {
        "X-Cache": "HIT",
        "X-Fallback-Used": "false",
        "ETag": "W/\"01001000-sec\"",
        "Content-Type": "application/json"
      },
      response: {
        cep: "01001-000",
        logradouro: "Praça da Sé",
        bairro: "Sé",
        localidade: "São Paulo",
        uf: "SP",
        ibge: "3550308",
        ddd: "11",
        metadata: {
          latency_ms: 24,
          source: "BrasilAPI (Hedged)"
        }
      }
    },
    {
      method: "GET",
      path: "/v1/cadastral/cnpj/{cnpj}",
      strategy: "Refresh-Ahead Cache",
      cache: "Soft: 12h / Hard: 48h",
      providers: ["Receita Federal", "MinhaReceita", "CNPJ.ws"],
      description: "Dados cadastrais completos. Utiliza cache antecipado (Refresh-Ahead) para garantir que consultas frequentes nunca encontrem dados frios.",
      params: [
        { name: "cnpj", type: "string", description: "CNPJ da empresa." }
      ],
      headers: {
        "X-Cache": "REVALIDATED",
        "X-Fallback-Used": "true",
        "X-Provider": "MinhaReceita"
      },
      response: {
        cnpj: "00.000.000/0001-91",
        razao_social: "BANCO DO BRASIL S.A.",
        data_abertura: "1966-08-01",
        situacao: "ATIVA",
        capital_social: 90000000000.00,
        qsa: [
          { nome: "TARCISIANA PAULA MARTINS", cargo: "Presidente" }
        ]
      }
    }
  ],
  financeiro: [
    {
      method: "GET",
      path: "/v1/financeiro/taxas/{sigla}",
      strategy: "Real-time Relay",
      cache: "Soft: 1h / Hard: 4h",
      providers: ["BCB", "B3", "IBGE"],
      description: "Taxas e indicadores econômicos com precisão oficial.",
      params: [
        { name: "sigla", type: "string", description: "Ex: selic, cdi, ipca." }
      ],
      headers: { "X-Cache": "HIT" },
      response: {
        nome: "SELIC",
        valor: 10.75,
        periodo: "maio/2026",
        fonte: "Banco Central do Brasil"
      }
    }
  ]
};

export default function DocsPage() {
  const [selectedDomain, setSelectedDomain] = useState("cadastral");

  return (
    <div className="flex min-h-screen bg-background pt-16">
      <div className="fixed inset-0 bg-noise pointer-events-none opacity-[0.03] z-[120]" />
      
      {/* Sidebar - Desktop Only */}
      <aside className="w-72 border-r border-white/5 bg-black/20 hidden lg:block fixed h-full z-10">
        <div className="p-6">
          <div className="relative mb-8">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Pesquisar manual..." 
              className="pl-9 bg-white/5 border-white/10 text-xs h-9 focus:ring-primary/20"
            />
          </div>
          
          <nav className="space-y-6">
            <div>
              <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mb-4 px-2">
                Arquitetura & Deploy
              </div>
              <button
                onClick={() => setSelectedDomain("deploy")}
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
                {domains.filter(d => d.id !== "deploy").map((domain) => (
                  <button
                    key={domain.id}
                    onClick={() => setSelectedDomain(domain.id)}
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
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-72 p-6 sm:p-10 lg:p-16 overflow-x-hidden">
        <div className="max-w-6xl mx-auto">
          {/* Quick Nav for Mobile */}
          <div className="lg:hidden flex overflow-x-auto gap-2 pb-6 mb-8 border-b border-white/5 no-scrollbar">
             {domains.map((d) => (
               <Button 
                key={d.id} 
                variant="ghost" 
                size="sm" 
                onClick={() => setSelectedDomain(d.id)}
                className={`whitespace-nowrap rounded-full text-[10px] px-4 h-8 ${selectedDomain === d.id ? "bg-primary/10 text-primary" : "text-muted-foreground"}`}
               >
                 {d.name}
               </Button>
             ))}
          </div>

          {selectedDomain === "deploy" ? (
            <SelfHostSection />
          ) : (
            <>
              <header className="mb-12 lg:mb-16">
                <div className="flex items-center gap-2 text-primary mb-4 sm:mb-6">
                  <Zap className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span className="text-[10px] sm:text-xs font-mono font-bold uppercase tracking-widest">Protocolo de Resiliência Ativo</span>
                </div>
                <h1 className="text-3xl sm:text-5xl font-bold tracking-tight mb-4 sm:mb-6 capitalize leading-[1.1]">
                  {selectedDomain} <span className="text-muted-foreground">Endpoints</span>
                </h1>
                <p className="text-muted-foreground text-base sm:text-xl max-w-3xl leading-relaxed">
                  Documentação detalhada para o domínio {selectedDomain}. Projetado para redundância extrema.
                </p>
              </header>

              <div className="space-y-24 sm:space-y-32">
                {endpoints[selectedDomain as keyof typeof endpoints]?.map((endpoint, i) => (
                  <div key={i} className="grid grid-cols-1 xl:grid-cols-2 gap-10 xl:gap-16 items-start">
                    {/* Info Side */}
                    <div>
                      <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-6">
                        <Badge className="bg-primary text-black font-black font-mono px-2 sm:px-3 py-1 text-[10px] sm:text-[11px] rounded-md">
                          {endpoint.method}
                        </Badge>
                        <code className="text-xs sm:text-sm font-mono font-bold text-white/90 bg-white/5 px-2 sm:px-3 py-1 rounded-md border border-white/10 break-all">
                          {endpoint.path}
                        </code>
                      </div>

                      <h2 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6 tracking-tight">Visão Geral</h2>
                      <p className="text-sm sm:text-lg text-muted-foreground mb-8 leading-relaxed">
                        {endpoint.description}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10 sm:mb-12">
                        <div className="p-4 sm:p-5 rounded-xl bg-white/[0.02] border border-white/5">
                          <div className="text-[10px] font-bold text-primary uppercase tracking-widest mb-3 flex items-center gap-2">
                            <Zap className="w-3 h-3" /> Estratégia
                          </div>
                          <div className="text-sm sm:text-base text-white font-bold">{endpoint.strategy}</div>
                          <div className="text-[10px] sm:text-xs text-muted-foreground mt-1">{endpoint.cache}</div>
                        </div>
                        <div className="p-4 sm:p-5 rounded-xl bg-white/[0.02] border border-white/5">
                          <div className="text-[10px] font-bold text-primary uppercase tracking-widest mb-3 flex items-center gap-2">
                            <RefreshCw className="w-3 h-3" /> Provedores
                          </div>
                          <div className="flex flex-wrap gap-2 mt-2">
                            {endpoint.providers.map(p => (
                              <Badge key={p} variant="secondary" className="bg-white/5 text-[8px] sm:text-[9px] hover:bg-white/10 border-white/5">
                                {p}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-6 overflow-x-auto">
                        <div className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Parâmetros</div>
                        <div className="border border-white/5 rounded-xl min-w-[500px] xl:min-w-0">
                          <table className="w-full text-xs sm:text-sm text-left">
                            <thead className="bg-white/5 text-muted-foreground font-medium">
                              <tr>
                                <th className="px-4 sm:px-6 py-3">Nome</th>
                                <th className="px-4 sm:px-6 py-3">Tipo</th>
                                <th className="px-4 sm:px-6 py-3">Descrição</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                              {endpoint.params.map((param, pi) => (
                                <tr key={pi} className="hover:bg-white/[0.01] transition-colors">
                                  <td className="px-4 sm:px-6 py-4 font-mono font-bold text-primary">{param.name}</td>
                                  <td className="px-4 sm:px-6 py-4 font-mono text-[10px] sm:text-[11px] text-muted-foreground">{param.type}</td>
                                  <td className="px-4 sm:px-6 py-4 text-gray-400 leading-relaxed">{param.description}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>

                    {/* Console Side */}
                    <div className="xl:sticky xl:top-28 space-y-6">
                      <Card className="bg-[#080808] border-white/10 overflow-hidden shadow-2xl">
                        <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-white/5 bg-white/5 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-[9px] sm:text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Request Inspector</span>
                          </div>
                          <Button size="icon" variant="ghost" className="h-7 w-7 sm:h-8 sm:w-8 text-muted-foreground hover:text-primary transition-colors">
                            <Copy className="w-3 h-3 sm:w-4 sm:h-4" />
                          </Button>
                        </div>
                        
                        <Tabs defaultValue="response">
                          <div className="px-4 sm:px-6 py-2 border-b border-white/5 bg-white/[0.02]">
                            <TabsList className="bg-transparent h-auto p-0 gap-4 sm:gap-6">
                              <TabsTrigger value="response" className="text-[9px] sm:text-[10px] font-bold p-0 pb-2 bg-transparent border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary rounded-none uppercase tracking-widest">Response</TabsTrigger>
                              <TabsTrigger value="headers" className="text-[9px] sm:text-[10px] font-bold p-0 pb-2 bg-transparent border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary rounded-none uppercase tracking-widest">Headers</TabsTrigger>
                            </TabsList>
                          </div>
                          
                          <TabsContent value="response" className="p-4 sm:p-6 m-0 bg-black/40 overflow-x-auto">
                            <pre className="text-xs sm:text-sm font-mono leading-relaxed text-emerald-400">
                              <code>{JSON.stringify(endpoint.response, null, 2)}</code>
                            </pre>
                          </TabsContent>
                          
                          <TabsContent value="headers" className="p-4 sm:p-6 m-0 bg-black/40">
                            <div className="space-y-2 font-mono text-[10px] sm:text-xs">
                              {Object.entries(endpoint.headers).map(([key, value]) => (
                                <div key={key} className="flex gap-2">
                                  <span className="text-muted-foreground min-w-[100px]">{key}:</span>
                                  <span className="text-primary font-bold break-all">{value}</span>
                                </div>
                              ))}
                            </div>
                          </TabsContent>
                        </Tabs>
                      </Card>
                    </div>
                  </div>
                ))}
              </div>

              <ErrorHandlingSection />
            </>
          )}
        </div>
      </main>
    </div>
  );
}

function ErrorHandlingSection() {
  return (
    <section className="mt-24 sm:mt-40 pt-12 sm:pt-20 border-t border-white/5">
      <div className="flex items-center gap-3 mb-6 sm:mb-8">
        <AlertTriangle className="w-5 h-5 sm:w-6 sm:h-6 text-red-500" />
        <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">Erros & Status Codes</h2>
      </div>
      <p className="text-sm sm:text-lg text-muted-foreground mb-8 sm:mb-12 max-w-3xl leading-relaxed">
        Padrão <code className="text-white">RFC 7807</code> para reportar falhas críticas.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
        <Card className="bg-card border-red-500/10">
          <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 pb-4">
             <div className="font-bold text-red-500 font-mono tracking-tighter text-xs sm:text-sm">HTTP 503 SERVICE UNAVAILABLE</div>
          </CardHeader>
          <CardContent className="pt-6">
            <pre className="text-[10px] sm:text-xs font-mono p-4 bg-black/40 rounded-lg text-red-400 overflow-x-auto">
{`{
  "type": "error/fallback-exhausted",
  "status": 503,
  "hedged_attempts": 3
}`}
            </pre>
          </CardContent>
        </Card>

        <Card className="bg-card border-white/10">
          <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 pb-4">
             <div className="font-bold text-white font-mono tracking-tighter text-xs sm:text-sm">HTTP 404 NOT FOUND</div>
          </CardHeader>
          <CardContent className="pt-6">
            <pre className="text-[10px] sm:text-xs font-mono p-4 bg-black/40 rounded-lg text-gray-400 overflow-x-auto">
{`{
  "type": "error/not-found",
  "status": 404
}`}
            </pre>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

function SelfHostSection() {
  return (
    <div className="max-w-4xl">
      <header className="mb-12 sm:mb-16">
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight mb-4 sm:mb-6">Self-Host <span className="text-muted-foreground">Deploy</span></h1>
        <p className="text-sm sm:text-xl text-muted-foreground leading-relaxed">
          O Cerne é desenhado para ser rodado em sua própria infraestrutura.
        </p>
      </header>

      <div className="space-y-10 sm:space-y-12">
        <section className="space-y-6">
          <h3 className="text-xl sm:text-2xl font-bold flex items-center gap-3">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary text-xs sm:text-sm font-black">1</div>
            Dependências
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 sm:p-6 rounded-2xl bg-white/[0.02] border border-white/5">
              <div className="font-bold mb-2 text-sm sm:text-base">Redis 7.0+</div>
              <p className="text-xs sm:text-sm text-muted-foreground">Essencial para o RefreshAheadCache.</p>
            </div>
            <div className="p-4 sm:p-6 rounded-2xl bg-white/[0.02] border border-white/5">
              <div className="font-bold mb-2 text-sm sm:text-base">JDK 21 (LTS)</div>
              <p className="text-xs sm:text-sm text-muted-foreground">Virtual Threads (Project Loom).</p>
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <h3 className="text-xl sm:text-2xl font-bold flex items-center gap-3">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary text-xs sm:text-sm font-black">2</div>
            Docker Compose
          </h3>
          <Card className="bg-[#080808] border-white/10">
            <div className="p-4 sm:p-6">
              <pre className="text-[10px] sm:text-xs font-mono text-emerald-400 overflow-x-auto leading-relaxed">
{`services:
  cerne-gateway:
    image: cernebr/gateway:latest
    environment:
      - SPRING_DATA_REDIS_HOST=redis
      - CERNE_RESILIENCE_TIMEOUT=150ms`}
              </pre>
            </div>
          </Card>
        </section>
      </div>
    </div>
  );
}
