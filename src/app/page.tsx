"use client";

import React from "react";
import Link from "next/link";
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
  Copy,
  ExternalLink
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

// Animation Variants
const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
} as any;

const staggerContainer = {
  initial: {},
  whileInView: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    }
  },
  viewport: { once: true, amount: 0.2 }
};

const staggerItem = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] }
} as any;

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
      <div className="fixed inset-0 bg-noise z-50 pointer-events-none opacity-[0.03]" />
      
      {/* Hero Section */}
      <section className="relative pt-32 pb-32 overflow-hidden">
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              <Badge variant="outline" className="mb-6 border-primary/20 text-primary bg-primary/5 px-4 py-1 rounded-full text-[10px] sm:text-xs font-mono uppercase tracking-[0.2em]">
                ENGINE V1.0 • HEDGED REQUESTS ACTIVE
              </Badge>
              <h1 className="text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-bold tracking-tighter mb-8 bg-clip-text text-transparent bg-gradient-to-b from-white to-white/40 leading-[0.95]">
                Latência Zero. <br />
                <span className="text-primary text-glow">Resiliência Absoluta.</span>
              </h1>
              <p className="text-base sm:text-lg md:text-xl text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed px-4">
                A infraestrutura de dados definitiva para o Brasil. Unificando CEP, CNPJ, FIPE e mais em uma única API com failover em submilissegundos.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 px-6">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="w-full sm:w-auto">
                  <Link 
                    href="/docs" 
                    className={cn(
                      buttonVariants({ variant: "default", size: "lg" }),
                      "w-full sm:w-auto h-14 px-10 text-lg font-bold bg-primary text-primary-foreground shadow-2xl shadow-primary/20 hover:shadow-primary/40 transition-all"
                    )}
                  >
                    Começar Agora <ArrowRight className="ml-2 w-5 h-5" />
                  </Link>
                </motion.div>
                
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="w-full sm:w-auto">
                  <Link 
                    href="/docs" 
                    className={cn(
                      buttonVariants({ variant: "outline", size: "lg" }),
                      "w-full sm:w-auto h-14 px-10 text-lg font-bold border-white/10 hover:bg-white/5 backdrop-blur-sm"
                    )}
                  >
                    Ver Documentação
                  </Link>
                </motion.div>
              </div>
            </motion.div>
          </div>

          {/* Interactive Terminal Mock */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="mt-24 max-w-4xl mx-auto px-4"
          >
            <div className="rounded-2xl border border-white/10 bg-black/60 backdrop-blur-2xl shadow-[0_0_50px_-12px_rgba(0,255,153,0.15)] overflow-hidden">
              <div className="flex items-center justify-between px-5 py-3 border-b border-white/5 bg-white/5">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/40" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/40" />
                  <div className="w-3 h-3 rounded-full bg-green-500/40" />
                </div>
                <div className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                  <Activity className="w-3 h-3 text-primary animate-pulse" /> Performance Monitor
                </div>
              </div>
              <div className="p-6 sm:p-8 font-mono text-sm sm:text-base leading-relaxed overflow-x-auto">
                <div className="flex items-center gap-4 mb-3">
                  <span className="text-primary font-bold">❯</span>
                  <span className="text-white">GET /v1/veicular/fipe/001234-5</span>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
                  <span className="text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/20 font-bold">200 OK</span>
                  <span className="text-muted-foreground">34ms</span>
                  <span className="text-primary/80 whitespace-nowrap">Source: Cache (Soft TTL)</span>
                </div>
                <div className="mt-6 text-muted-foreground italic text-xs sm:text-sm border-l-2 border-primary/20 pl-4 py-1">
                  {"// Hedged Request: Racing 3 providers... Winner: FipeAPI (21ms)"}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Bento Grid Features */}
      <section className="py-32 border-t border-white/5 relative">
        <div className="container mx-auto px-4">
          <motion.div 
            {...fadeInUp}
            className="mb-20 text-center md:text-left"
          >
            <h2 className="text-4xl sm:text-5xl font-bold tracking-tighter mb-6 leading-tight">Arquitetura de Guerra</h2>
            <p className="text-muted-foreground text-lg max-w-2xl">Construído para quem não pode falhar. Nossa pilha é otimizada para consistência extrema e velocidade absurda.</p>
          </motion.div>

          <motion.div 
            variants={staggerContainer}
            initial="initial"
            whileInView="whileInView"
            viewport={{ once: true, amount: 0.1 }}
            className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6 md:auto-rows-[280px]"
          >
            {/* Feature 1: Hedged Requests */}
            <motion.div variants={staggerItem} className="md:col-span-2 md:row-span-2 group">
              <Card className="h-full bg-card border-white/5 hover:border-primary/20 transition-all duration-500 overflow-hidden relative">
                <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 group-hover:scale-110 transition-all duration-700">
                  <Zap className="w-64 h-64 text-primary" />
                </div>
                <CardContent className="p-8 sm:p-12 h-full flex flex-col justify-between relative z-10">
                  <div>
                    <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-8 text-primary shadow-inner shadow-primary/20">
                      <Zap className="w-7 h-7" />
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-bold mb-6">Hedged Requests</h3>
                    <p className="text-lg text-muted-foreground leading-relaxed max-w-md">
                      Não esperamos pelo provedor mais lento. Disparamos múltiplas consultas simultâneas e entregamos a resposta do primeiro que chegar. Latência da cauda (P99) reduzida em até 80%.
                    </p>
                  </div>
                  <div className="mt-10 flex flex-wrap gap-3">
                    <Badge variant="secondary" className="bg-white/5 text-[11px] px-3 py-1 font-mono">P99 OPTIMIZED</Badge>
                    <Badge variant="secondary" className="bg-white/5 text-[11px] px-3 py-1 font-mono">RACING PROVIDERS</Badge>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Feature 2: Cache SWR */}
            <motion.div variants={staggerItem}>
              <Card className="h-full bg-card border-white/5 hover:border-primary/20 transition-all duration-500">
                <CardContent className="p-8 h-full flex flex-col justify-center">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center mb-6 text-blue-400">
                    <Cpu className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">Soft/Hard TTL</h3>
                  <p className="text-muted-foreground leading-relaxed">Stale-While-Revalidate agressivo. Dados prontos antes mesmo do pedido.</p>
                </CardContent>
              </Card>
            </motion.div>

            {/* Feature 3: Multi-Provider */}
            <motion.div variants={staggerItem}>
              <Card className="h-full bg-card border-white/5 hover:border-primary/20 transition-all duration-500">
                <CardContent className="p-8 h-full flex flex-col justify-center">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-6 text-emerald-400">
                    <Layers className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">Fallback Infinito</h3>
                  <p className="text-muted-foreground leading-relaxed">Integração com 10+ provedores. Se um cai, o Cerne nem sente.</p>
                </CardContent>
              </Card>
            </motion.div>

            {/* Feature 4: Global Infra */}
            <motion.div variants={staggerItem} className="md:col-span-2">
              <Card className="h-full bg-card border-white/5 hover:border-primary/20 transition-all duration-500 overflow-hidden group">
                <CardContent className="p-8 sm:p-10 h-full flex items-center gap-10">
                  <div className="flex-1">
                    <div className="w-12 h-12 rounded-xl bg-orange-500/10 flex items-center justify-center mb-6 text-orange-400">
                       <Globe className="w-6 h-6" />
                    </div>
                    <h3 className="text-2xl font-bold mb-4">Infraestrutura Nacional</h3>
                    <p className="text-muted-foreground leading-relaxed">Operamos perto dos dados. Menos saltos, mais velocidade para aplicações de alta demanda no Brasil.</p>
                  </div>
                  <div className="hidden lg:block opacity-10 group-hover:opacity-30 group-hover:scale-125 transition-all duration-1000">
                    <Globe className="w-32 h-32 text-primary" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Developer Experience Section */}
      <section className="py-32 border-t border-white/5 bg-black/40 relative">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
              <motion.div {...fadeInUp}>
                <h2 className="text-4xl sm:text-5xl font-bold tracking-tighter mb-8 leading-tight">Developer First, <br />Sempre.</h2>
                <div className="space-y-6">
                  {[
                    "Documentação Swagger nativa e atualizada.",
                    "SDKs oficiais para TypeScript, Go e Python.",
                    "Dashboard em tempo real para monitorar latência.",
                    "Logs detalhados de cada Hedged Request."
                  ].map((item, i) => (
                    <motion.div 
                      key={i} 
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1 }}
                      className="flex items-start gap-4 text-base sm:text-lg text-muted-foreground group"
                    >
                      <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center mt-1 group-hover:bg-primary/20 transition-colors">
                        <CheckCircle2 className="w-4 h-4 text-primary" />
                      </div>
                      <span className="group-hover:text-white transition-colors">{item}</span>
                    </motion.div>
                  ))}
                </div>
                <div className="mt-12">
                  <motion.div whileHover={{ x: 10 }} transition={{ type: "spring", stiffness: 400 }}>
                    <Link href="/docs" className="group text-primary font-bold text-lg flex items-center">
                      Explorar APIs disponíveis <ArrowRight className="ml-3 w-6 h-6 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </motion.div>
                </div>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, x: 40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="relative"
              >
                <div className="absolute -inset-4 bg-gradient-to-r from-primary/30 to-blue-500/30 rounded-3xl blur-[80px] opacity-20" />
                <Card className="relative bg-[#080808] border-white/10 overflow-hidden shadow-2xl">
                  <Tabs defaultValue="curl" className="w-full">
                    <div className="px-5 pt-5 flex items-center justify-between border-b border-white/5 bg-white/[0.02]">
                      <TabsList className="bg-transparent border-none p-0 gap-6 overflow-x-auto h-auto no-scrollbar">
                        {["curl", "ts", "python"].map((tab) => (
                          <TabsTrigger 
                            key={tab}
                            value={tab} 
                            className="data-[state=active]:bg-transparent data-[state=active]:text-primary border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-0 pb-3 text-xs font-bold uppercase tracking-widest transition-all"
                          >
                            {tab === "ts" ? "TypeScript" : tab}
                          </TabsTrigger>
                        ))}
                      </TabsList>
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-white mb-2">
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                    <CardContent className="p-0 font-mono text-sm sm:text-base">
                      <TabsContent value="curl" className="p-6 sm:p-10 m-0 bg-black/40">
                        <pre className="text-primary/90 overflow-x-auto leading-relaxed"><code>{codeExamples.curl}</code></pre>
                      </TabsContent>
                      <TabsContent value="ts" className="p-6 sm:p-10 m-0 bg-black/40">
                        <pre className="text-primary/90 overflow-x-auto leading-relaxed"><code>{codeExamples.ts}</code></pre>
                      </TabsContent>
                      <TabsContent value="python" className="p-6 sm:p-10 m-0 bg-black/40">
                        <pre className="text-primary/90 overflow-x-auto leading-relaxed"><code>{codeExamples.python}</code></pre>
                      </TabsContent>
                    </CardContent>
                  </Tabs>
                </Card>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Domain Grid */}
      <section className="py-32 border-t border-white/5">
        <div className="container mx-auto px-4">
          <motion.div {...fadeInUp} className="text-center mb-24">
            <h2 className="text-4xl sm:text-5xl font-bold tracking-tighter mb-4">Ecossistema de Dados</h2>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto">Cobertura nacional unificada em uma única interface inteligente.</p>
          </motion.div>
          
          <motion.div 
            variants={staggerContainer}
            initial="initial"
            whileInView="whileInView"
            viewport={{ once: true }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {[
              { icon: Terminal, name: "Cadastral", desc: "CEP, CPF, CNPJ" },
              { icon: Zap, name: "Financeiro", desc: "Taxas, Câmbio, PIX" },
              { icon: ShieldCheck, name: "Jurídico", desc: "Processos, Tribunais" },
              { icon: Layers, name: "Fiscal", desc: "NFe, CNDs, Simples" },
              { icon: Activity, name: "Saúde", desc: "CNS, CRM, SISAB" },
              { icon: Globe, name: "Veicular", desc: "FIPE, Placas, Renavam" },
              { icon: Code2, name: "Insights", desc: "B2B Analytics" },
              { icon: Cpu, name: "Operacional", desc: "Monitoring & Ops" },
            ].map((domain, i) => (
              <motion.div 
                key={i} 
                variants={staggerItem}
                whileHover={{ y: -8, scale: 1.02 }}
                className="p-8 rounded-2xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] hover:border-primary/20 transition-all group cursor-pointer"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-6 text-primary group-hover:bg-primary group-hover:text-black transition-all duration-300">
                  <domain.icon className="w-6 h-6" />
                </div>
                <h4 className="text-lg font-bold text-white mb-2">{domain.name}</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">{domain.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 border-t border-white/5 relative overflow-hidden">
        <div className="absolute inset-0 bg-primary/5 blur-[150px] rounded-full -mb-96" />
        <div className="container mx-auto px-4 relative z-10">
          <motion.div 
            {...fadeInUp}
            className="max-w-4xl mx-auto p-12 sm:p-20 rounded-[40px] bg-gradient-to-b from-white/[0.03] to-transparent border border-white/10 text-center backdrop-blur-xl shadow-2xl"
          >
            <h2 className="text-4xl sm:text-6xl font-bold tracking-tighter mb-8 leading-tight">Pronto para <br />acelerar sua infra?</h2>
            <p className="text-muted-foreground text-lg sm:text-xl mb-12 max-w-2xl mx-auto">Junte-se a centenas de desenvolvedores que já utilizam o Cerne para escalar no Brasil sem comprometer a estabilidade.</p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="w-full sm:w-auto">
                <Link 
                  href="/docs" 
                  className={cn(
                    buttonVariants({ variant: "default", size: "lg" }),
                    "w-full sm:w-auto h-16 px-12 text-xl font-bold bg-primary text-primary-foreground rounded-2xl shadow-xl shadow-primary/20"
                  )}
                >
                  Criar Instância Gratuita
                </Link>
              </motion.div>
              
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="w-full sm:w-auto">
                <Link 
                  href="https://github.com/Jovinull/gateway-nacional" 
                  target="_blank"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "w-full sm:w-auto h-16 px-12 text-xl font-bold border-white/10 hover:bg-white/5 rounded-2xl"
                  )}
                >
                  GitHub Project
                </Link>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

