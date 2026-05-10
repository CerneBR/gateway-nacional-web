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
      
      {/* Sidebar */}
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
      <main className="flex-1 lg:ml-72 p-8 lg:p-16">
        <div className="max-w-6xl mx-auto">
          {selectedDomain === "deploy" ? (
            <SelfHostSection />
          ) : (
            <>
              <header className="mb-16">
                <div className="flex items-center gap-2 text-primary mb-6">
                  <Zap className="w-5 h-5" />
                  <span className="text-xs font-mono font-bold uppercase tracking-widest">Protocolo de Resiliência Ativo</span>
                </div>
                <h1 className="text-5xl font-bold tracking-tight mb-6 capitalize leading-[1.1]">
                  {selectedDomain} <span className="text-muted-foreground">Endpoints</span>
                </h1>
                <p className="text-muted-foreground text-xl max-w-3xl leading-relaxed">
                  Documentação detalhada para o domínio {selectedDomain}. Cada rota no Cerne é projetada para ser indestrutível, utilizando múltiplas camadas de redundância.
                </p>
              </header>

              <div className="space-y-32">
                {endpoints[selectedDomain as keyof typeof endpoints]?.map((endpoint, i) => (
                  <div key={i} className="grid grid-cols-1 xl:grid-cols-2 gap-16 items-start">
                    {/* Info Side */}
                    <div>
                      <div className="flex flex-wrap items-center gap-3 mb-6">
                        <Badge className="bg-primary text-black font-black font-mono px-3 py-1 text-[11px] rounded-md">
                          {endpoint.method}
                        </Badge>
                        <code className="text-sm font-mono font-bold text-white/90 bg-white/5 px-3 py-1 rounded-md border border-white/10">
                          {endpoint.path}
                        </code>
                      </div>

                      <h2 className="text-3xl font-bold mb-6 tracking-tight">Visão Geral</h2>
                      <p className="text-muted-foreground mb-8 text-lg leading-relaxed">
                        {endpoint.description}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-12">
                        <div className="p-5 rounded-xl bg-white/[0.02] border border-white/5">
                          <div className="text-[10px] font-bold text-primary uppercase tracking-widest mb-3 flex items-center gap-2">
                            <Zap className="w-3 h-3" /> Estratégia
                          </div>
                          <div className="text-white font-bold">{endpoint.strategy}</div>
                          <div className="text-xs text-muted-foreground mt-1">{endpoint.cache}</div>
                        </div>
                        <div className="p-5 rounded-xl bg-white/[0.02] border border-white/5">
                          <div className="text-[10px] font-bold text-primary uppercase tracking-widest mb-3 flex items-center gap-2">
                            <RefreshCw className="w-3 h-3" /> Provedores
                          </div>
                          <div className="flex flex-wrap gap-2 mt-2">
                            {endpoint.providers.map(p => (
                              <Badge key={p} variant="secondary" className="bg-white/5 text-[9px] hover:bg-white/10 border-white/5">
                                {p}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-6">
                        <div className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Parâmetros de Entrada</div>
                        <div className="border border-white/5 rounded-xl overflow-hidden">
                          <table className="w-full text-sm text-left">
                            <thead className="bg-white/5 text-muted-foreground font-medium">
                              <tr>
                                <th className="px-6 py-3">Nome</th>
                                <th className="px-6 py-3">Tipo</th>
                                <th className="px-6 py-3">Descrição</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                              {endpoint.params.map((param, pi) => (
                                <tr key={pi} className="hover:bg-white/[0.01] transition-colors">
                                  <td className="px-6 py-4 font-mono font-bold text-primary">{param.name}</td>
                                  <td className="px-6 py-4 font-mono text-[11px] text-muted-foreground">{param.type}</td>
                                  <td className="px-6 py-4 text-gray-400 leading-relaxed">{param.description}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>

                    {/* Console Side */}
                    <div className="sticky top-28 space-y-6">
                      <Card className="bg-[#080808] border-white/10 overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
                        <div className="px-6 py-4 border-b border-white/5 bg-white/5 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="flex gap-1.5">
                              <div className="w-2 h-2 rounded-full bg-red-500/30" />
                              <div className="w-2 h-2 rounded-full bg-yellow-500/30" />
                              <div className="w-2 h-2 rounded-full bg-green-500/30" />
                            </div>
                            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-2">Request Inspector</span>
                          </div>
                          <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-primary transition-colors">
                            <Copy className="w-4 h-4" />
                          </Button>
                        </div>
                        
                        <Tabs defaultValue="response">
                          <div className="px-6 py-2 border-b border-white/5 bg-white/[0.02]">
                            <TabsList className="bg-transparent h-auto p-0 gap-6">
                              <TabsTrigger value="response" className="text-[10px] font-bold p-0 pb-2 bg-transparent border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary rounded-none transition-all uppercase tracking-widest">Response</TabsTrigger>
                              <TabsTrigger value="headers" className="text-[10px] font-bold p-0 pb-2 bg-transparent border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary rounded-none transition-all uppercase tracking-widest">Headers</TabsTrigger>
                            </TabsList>
                          </div>
                          
                          <TabsContent value="response" className="p-6 m-0 bg-black/40">
                            <pre className="text-sm font-mono leading-relaxed overflow-x-auto text-emerald-400 selection:bg-primary/20">
                              <code>{JSON.stringify(endpoint.response, null, 2)}</code>
                            </pre>
                          </TabsContent>
                          
                          <TabsContent value="headers" className="p-6 m-0 bg-black/40">
                            <div className="space-y-3 font-mono text-xs">
                              {Object.entries(endpoint.headers).map(([key, value]) => (
                                <div key={key} className="flex gap-4">
                                  <span className="text-muted-foreground min-w-[120px]">{key}:</span>
                                  <span className="text-primary font-bold">{value}</span>
                                </div>
                              ))}
                            </div>
                          </TabsContent>
                        </Tabs>
                      </Card>

                      <div className="px-4 py-3 rounded-lg border border-primary/10 bg-primary/[0.02] flex items-center justify-between">
                         <div className="flex items-center gap-3">
                            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                            <span className="text-[10px] font-bold text-white uppercase tracking-widest">Self-Host Health OK</span>
                         </div>
                         <div className="text-[10px] font-mono text-muted-foreground">SSL_READY: TRUE</div>
                      </div>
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
    <section className="mt-40 pt-20 border-t border-white/5">
      <div className="flex items-center gap-3 mb-8">
        <AlertTriangle className="w-6 h-6 text-red-500" />
        <h2 className="text-4xl font-bold tracking-tight">Erros & Status Codes</h2>
      </div>
      <p className="text-muted-foreground text-lg mb-12 max-w-3xl leading-relaxed">
        O Cerne utiliza o padrão <code className="text-white">RFC 7807 (Problem Details for HTTP APIs)</code> para reportar falhas. Abaixo estão as situações críticas de erro.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="bg-card border-red-500/10">
          <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 pb-4">
             <div className="font-bold text-red-500 font-mono tracking-tighter">HTTP 503 SERVICE UNAVAILABLE</div>
             <Badge className="bg-red-500/10 text-red-500 border-red-500/20">Critical</Badge>
          </CardHeader>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground mb-4">Fallback Total Exausto. Ocorre quando todos os provedores redundantes falham e o cache expirou totalmente.</p>
            <pre className="text-xs font-mono p-4 bg-black/40 rounded-lg text-red-400">
{`{
  "type": "https://cernebr.dev.br/errors/fallback-exhausted",
  "title": "Todos os provedores falharam",
  "status": 503,
  "detail": "As tentativas com BrasilAPI e ViaCEP excederam o tempo limite.",
  "instance": "/v1/cadastral/cep/01001000",
  "hedged_attempts": 3
}`}
            </pre>
          </CardContent>
        </Card>

        <Card className="bg-card border-white/10">
          <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 pb-4">
             <div className="font-bold text-white font-mono tracking-tighter">HTTP 404 NOT FOUND</div>
             <Badge className="bg-white/5 text-muted-foreground border-white/10">Standard</Badge>
          </CardHeader>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground mb-4">Recurso não encontrado após consulta em todos os canais oficiais.</p>
            <pre className="text-xs font-mono p-4 bg-black/40 rounded-lg text-gray-400">
{`{
  "type": "https://cernebr.dev.br/errors/not-found",
  "title": "Recurso Inexistente",
  "status": 404,
  "detail": "A placa ABC1D23 não foi localizada em nenhum registro nacional."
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
      <header className="mb-16">
        <h1 className="text-5xl font-bold tracking-tight mb-6">Self-Host <span className="text-muted-foreground">Deploy</span></h1>
        <p className="text-muted-foreground text-xl leading-relaxed">
          O Cerne é desenhado para ser rodado em sua própria infraestrutura. Siga os passos abaixo para garantir performance de submilissegundos.
        </p>
      </header>

      <div className="space-y-12">
        <section className="space-y-6">
          <h3 className="text-2xl font-bold flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary text-sm font-black">1</div>
            Dependências Obrigatórias
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
              <div className="font-bold mb-2">Redis 7.0+</div>
              <p className="text-sm text-muted-foreground">Essencial para o RefreshAheadCache e controle de Soft/Hard TTL. Sem Redis, o gateway operará em modo degradação.</p>
            </div>
            <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5">
              <div className="font-bold mb-2">JDK 21 (LTS)</div>
              <p className="text-sm text-muted-foreground">Otimizado para Virtual Threads (Project Loom). Utilize distribuições GraalVM para performance extrema.</p>
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <h3 className="text-2xl font-bold flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary text-sm font-black">2</div>
            Docker Compose Quickstart
          </h3>
          <Card className="bg-[#080808] border-white/10">
            <div className="p-6">
              <pre className="text-xs font-mono text-emerald-400 overflow-x-auto leading-relaxed">
{`services:
  cerne-gateway:
    image: cernebr/gateway:latest
    environment:
      - SPRING_DATA_REDIS_HOST=redis
      - CERNE_RESILIENCE_TIMEOUT=150ms
      - CERNE_REFRESH_AHEAD_ENABLED=true
    ports:
      - "8080:8080"
  
  redis:
    image: redis:7-alpine`}
              </pre>
            </div>
          </Card>
        </section>

        <section className="p-8 rounded-2xl bg-primary/[0.03] border border-primary/20">
          <div className="flex items-start gap-4">
             <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <Info className="w-6 h-6" />
             </div>
             <div>
               <h4 className="font-bold text-white mb-2">Dica de Performance</h4>
               <p className="text-sm text-muted-foreground leading-relaxed">
                 Sempre execute o gateway e o Redis na mesma sub-rede/disponibilidade. Cada milissegundo de latência interna impacta a estratégia de Hedged Requests.
               </p>
             </div>
          </div>
        </section>
      </div>
    </div>
  );
}
