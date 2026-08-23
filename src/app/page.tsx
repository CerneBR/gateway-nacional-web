'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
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
  ExternalLink,
} from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

// Animation Variants
const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
} as any;

const staggerContainer = {
  initial: {},
  whileInView: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
  viewport: { once: true, amount: 0.2 },
};

const staggerItem = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
} as any;

export default function Home() {
  // Exemplos deliberadamente sem SDK: o gateway é HTTP/JSON puro e público
  // (sem camada de autenticação), então o cliente nativo de cada linguagem
  // já basta — e o exemplo continua verdadeiro sem depender de um pacote
  // publicado. Path real é /api/v1/**.
  const codeExamples = {
    curl: `curl -X GET "https://api.cernebr.dev.br/api/v1/cep/01001000"`,
    ts: `const res = await fetch(
  "https://api.cernebr.dev.br/api/v1/cep/01001000"
);
const data = await res.json();`,
    python: `import requests

res = requests.get("https://api.cernebr.dev.br/api/v1/cep/01001000")
data = res.json()`,
  };

  return (
    <div className="bg-background bg-grid selection:bg-primary/30 flex min-h-screen flex-col overflow-x-hidden">
      <div className="bg-noise pointer-events-none fixed inset-0 z-50 opacity-[0.03]" />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-32 pb-32">
        <div className="relative z-10 container mx-auto px-4">
          <div className="mx-auto max-w-4xl text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              <Badge
                variant="outline"
                className="border-primary/20 text-primary bg-primary/5 mb-6 rounded-full px-4 py-1 font-mono text-[10px] tracking-[0.2em] uppercase sm:text-xs"
              >
                ENGINE V1.0 • HEDGED REQUESTS ACTIVE
              </Badge>
              <h1 className="mb-8 bg-gradient-to-b from-white to-white/40 bg-clip-text text-5xl leading-[0.95] font-bold tracking-tighter text-transparent sm:text-7xl md:text-8xl lg:text-9xl">
                Latência Zero. <br />
                <span className="text-primary text-glow">
                  Resiliência Absoluta.
                </span>
              </h1>
              <p className="text-muted-foreground mx-auto mb-12 max-w-2xl px-4 text-base leading-relaxed sm:text-lg md:text-xl">
                A infraestrutura de dados definitiva para o Brasil. Unificando
                CEP, CNPJ, FIPE e mais em uma única API com failover em
                submilissegundos.
              </p>

              <div className="flex flex-col items-center justify-center gap-4 px-6 sm:flex-row">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-full sm:w-auto"
                >
                  <Link
                    href="/docs"
                    className={cn(
                      buttonVariants({ variant: 'default', size: 'lg' }),
                      'bg-primary text-primary-foreground shadow-primary/20 hover:shadow-primary/40 h-14 w-full px-10 text-lg font-bold shadow-2xl transition-all sm:w-auto'
                    )}
                  >
                    Começar Agora <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-full sm:w-auto"
                >
                  <Link
                    href="/docs"
                    className={cn(
                      buttonVariants({ variant: 'outline', size: 'lg' }),
                      'h-14 w-full border-white/10 px-10 text-lg font-bold backdrop-blur-sm hover:bg-white/5 sm:w-auto'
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
            className="mx-auto mt-24 max-w-4xl px-4"
          >
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-black/60 shadow-[0_0_50px_-12px_rgba(0,255,153,0.15)] backdrop-blur-2xl">
              <div className="flex items-center justify-between border-b border-white/5 bg-white/5 px-5 py-3">
                <div className="flex gap-2">
                  <div className="h-3 w-3 rounded-full bg-red-500/40" />
                  <div className="h-3 w-3 rounded-full bg-yellow-500/40" />
                  <div className="h-3 w-3 rounded-full bg-green-500/40" />
                </div>
                <div className="text-muted-foreground flex items-center gap-2 font-mono text-[10px] tracking-widest uppercase">
                  <Activity className="text-primary h-3 w-3 animate-pulse" />{' '}
                  Performance Monitor
                </div>
              </div>
              <div className="overflow-x-auto p-6 font-mono text-sm leading-relaxed sm:p-8 sm:text-base">
                <div className="mb-3 flex items-center gap-4">
                  <span className="text-primary font-bold">❯</span>
                  <span className="text-white">
                    GET /v1/veicular/fipe/001234-5
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
                  <span className="rounded border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 font-bold text-emerald-500">
                    200 OK
                  </span>
                  <span className="text-muted-foreground">34ms</span>
                  <span className="text-primary/80 whitespace-nowrap">
                    Source: Cache (Soft TTL)
                  </span>
                </div>
                <div className="text-muted-foreground border-primary/20 mt-6 border-l-2 py-1 pl-4 text-xs italic sm:text-sm">
                  {
                    '// Hedged Request: Racing 3 providers... Winner: FipeAPI (21ms)'
                  }
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Bento Grid Features */}
      <section className="relative border-t border-white/5 py-32">
        <div className="container mx-auto px-4">
          <motion.div {...fadeInUp} className="mb-20 text-center md:text-left">
            <h2 className="mb-6 text-4xl leading-tight font-bold tracking-tighter sm:text-5xl">
              Arquitetura de Guerra
            </h2>
            <p className="text-muted-foreground max-w-2xl text-lg">
              Construído para quem não pode falhar. Nossa pilha é otimizada para
              consistência extrema e velocidade absurda.
            </p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="initial"
            whileInView="whileInView"
            viewport={{ once: true, amount: 0.1 }}
            className="grid grid-cols-1 gap-6 md:auto-rows-[280px] md:grid-cols-3 lg:grid-cols-4"
          >
            {/* Feature 1: Hedged Requests */}
            <motion.div
              variants={staggerItem}
              className="group md:col-span-2 md:row-span-2"
            >
              <Card className="bg-card hover:border-primary/20 relative h-full overflow-hidden border-white/5 transition-all duration-500">
                <div className="absolute top-0 right-0 p-8 opacity-5 transition-all duration-700 group-hover:scale-110 group-hover:opacity-10">
                  <Zap className="text-primary h-64 w-64" />
                </div>
                <CardContent className="relative z-10 flex h-full flex-col justify-between p-8 sm:p-12">
                  <div>
                    <div className="bg-primary/10 text-primary shadow-primary/20 mb-8 flex h-14 w-14 items-center justify-center rounded-2xl shadow-inner">
                      <Zap className="h-7 w-7" />
                    </div>
                    <h3 className="mb-6 text-2xl font-bold sm:text-3xl">
                      Hedged Requests
                    </h3>
                    <p className="text-muted-foreground max-w-md text-lg leading-relaxed">
                      Não esperamos pelo provedor mais lento. Disparamos
                      múltiplas consultas simultâneas e entregamos a resposta do
                      primeiro que chegar. Latência da cauda (P99) reduzida em
                      até 80%.
                    </p>
                  </div>
                  <div className="mt-10 flex flex-wrap gap-3">
                    <Badge
                      variant="secondary"
                      className="bg-white/5 px-3 py-1 font-mono text-[11px]"
                    >
                      P99 OPTIMIZED
                    </Badge>
                    <Badge
                      variant="secondary"
                      className="bg-white/5 px-3 py-1 font-mono text-[11px]"
                    >
                      RACING PROVIDERS
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Feature 2: Cache SWR */}
            <motion.div variants={staggerItem}>
              <Card className="bg-card hover:border-primary/20 h-full border-white/5 transition-all duration-500">
                <CardContent className="flex h-full flex-col justify-center p-8">
                  <div className="mb-6 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                    <Cpu className="h-5 w-5" />
                  </div>
                  <h3 className="mb-3 text-xl font-bold">Soft/Hard TTL</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Stale-While-Revalidate agressivo. Dados prontos antes mesmo
                    do pedido.
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            {/* Feature 3: Multi-Provider */}
            <motion.div variants={staggerItem}>
              <Card className="bg-card hover:border-primary/20 h-full border-white/5 transition-all duration-500">
                <CardContent className="flex h-full flex-col justify-center p-8">
                  <div className="mb-6 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                    <Layers className="h-5 w-5" />
                  </div>
                  <h3 className="mb-3 text-xl font-bold">Fallback Infinito</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Integração com 10+ provedores. Se um cai, o Cerne nem sente.
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            {/* Feature 4: Global Infra */}
            <motion.div variants={staggerItem} className="md:col-span-2">
              <Card className="bg-card hover:border-primary/20 group h-full overflow-hidden border-white/5 transition-all duration-500">
                <CardContent className="flex h-full items-center gap-10 p-8 sm:p-10">
                  <div className="flex-1">
                    <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-orange-500/10 text-orange-400">
                      <Globe className="h-6 w-6" />
                    </div>
                    <h3 className="mb-4 text-2xl font-bold">
                      Infraestrutura Nacional
                    </h3>
                    <p className="text-muted-foreground leading-relaxed">
                      Operamos perto dos dados. Menos saltos, mais velocidade
                      para aplicações de alta demanda no Brasil.
                    </p>
                  </div>
                  <div className="hidden opacity-10 transition-all duration-1000 group-hover:scale-125 group-hover:opacity-30 lg:block">
                    <Globe className="text-primary h-32 w-32" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Developer Experience Section */}
      <section className="relative border-t border-white/5 bg-black/40 py-32">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-6xl">
            <div className="grid grid-cols-1 items-center gap-20 lg:grid-cols-2">
              <motion.div {...fadeInUp}>
                <h2 className="mb-8 text-4xl leading-tight font-bold tracking-tighter sm:text-5xl">
                  Developer First, <br />
                  Sempre.
                </h2>
                <div className="space-y-6">
                  {[
                    'Documentação Swagger nativa e atualizada.',
                    'SDKs oficiais para TypeScript, Go e Python.',
                    'Dashboard em tempo real para monitorar latência.',
                    'Logs detalhados de cada Hedged Request.',
                  ].map((item, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1 }}
                      className="text-muted-foreground group flex items-start gap-4 text-base sm:text-lg"
                    >
                      <div className="bg-primary/10 group-hover:bg-primary/20 mt-1 flex h-6 w-6 items-center justify-center rounded-full transition-colors">
                        <CheckCircle2 className="text-primary h-4 w-4" />
                      </div>
                      <span className="transition-colors group-hover:text-white">
                        {item}
                      </span>
                    </motion.div>
                  ))}
                </div>
                <div className="mt-12">
                  <motion.div
                    whileHover={{ x: 10 }}
                    transition={{ type: 'spring', stiffness: 400 }}
                  >
                    <Link
                      href="/docs"
                      className="group text-primary flex items-center text-lg font-bold"
                    >
                      Explorar APIs disponíveis{' '}
                      <ArrowRight className="ml-3 h-6 w-6 transition-transform group-hover:translate-x-1" />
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
                <div className="from-primary/30 absolute -inset-4 rounded-3xl bg-gradient-to-r to-blue-500/30 opacity-20 blur-[80px]" />
                <Card className="relative overflow-hidden border-white/10 bg-[#080808] shadow-2xl">
                  <Tabs defaultValue="curl" className="w-full">
                    <div className="flex items-center justify-between border-b border-white/5 bg-white/[0.02] px-5 pt-5">
                      <TabsList className="no-scrollbar h-auto gap-6 overflow-x-auto border-none bg-transparent p-0">
                        {['curl', 'ts', 'python'].map((tab) => (
                          <TabsTrigger
                            key={tab}
                            value={tab}
                            className="data-[state=active]:text-primary data-[state=active]:border-primary rounded-none border-b-2 border-transparent px-0 pb-3 text-xs font-bold tracking-widest uppercase transition-all data-[state=active]:bg-transparent"
                          >
                            {tab === 'ts' ? 'TypeScript' : tab}
                          </TabsTrigger>
                        ))}
                      </TabsList>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="text-muted-foreground mb-2 h-8 w-8 hover:text-white"
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                    <CardContent className="p-0 font-mono text-sm sm:text-base">
                      <TabsContent
                        value="curl"
                        className="m-0 bg-black/40 p-6 sm:p-10"
                      >
                        <pre className="text-primary/90 overflow-x-auto leading-relaxed">
                          <code>{codeExamples.curl}</code>
                        </pre>
                      </TabsContent>
                      <TabsContent
                        value="ts"
                        className="m-0 bg-black/40 p-6 sm:p-10"
                      >
                        <pre className="text-primary/90 overflow-x-auto leading-relaxed">
                          <code>{codeExamples.ts}</code>
                        </pre>
                      </TabsContent>
                      <TabsContent
                        value="python"
                        className="m-0 bg-black/40 p-6 sm:p-10"
                      >
                        <pre className="text-primary/90 overflow-x-auto leading-relaxed">
                          <code>{codeExamples.python}</code>
                        </pre>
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
      <section className="border-t border-white/5 py-32">
        <div className="container mx-auto px-4">
          <motion.div {...fadeInUp} className="mb-24 text-center">
            <h2 className="mb-4 text-4xl font-bold tracking-tighter sm:text-5xl">
              Ecossistema de Dados
            </h2>
            <p className="text-muted-foreground mx-auto max-w-xl text-lg">
              Cobertura nacional unificada em uma única interface inteligente.
            </p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="initial"
            whileInView="whileInView"
            viewport={{ once: true }}
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            {[
              { icon: Terminal, name: 'Cadastral', desc: 'CEP, CPF, CNPJ' },
              { icon: Zap, name: 'Financeiro', desc: 'Taxas, Câmbio, PIX' },
              {
                icon: ShieldCheck,
                name: 'Jurídico',
                desc: 'Processos, Tribunais',
              },
              { icon: Layers, name: 'Fiscal', desc: 'NFe, CNDs, Simples' },
              { icon: Activity, name: 'Saúde', desc: 'CNS, CRM, SISAB' },
              { icon: Globe, name: 'Veicular', desc: 'FIPE, Placas, Renavam' },
              { icon: Code2, name: 'Insights', desc: 'B2B Analytics' },
              { icon: Cpu, name: 'Operacional', desc: 'Monitoring & Ops' },
            ].map((domain, i) => (
              <motion.div
                key={i}
                variants={staggerItem}
                whileHover={{ y: -8, scale: 1.02 }}
                className="hover:border-primary/20 group cursor-pointer rounded-2xl border border-white/5 bg-white/[0.02] p-8 transition-all hover:bg-white/[0.05]"
              >
                <div className="bg-primary/10 text-primary group-hover:bg-primary mb-6 flex h-12 w-12 items-center justify-center rounded-xl transition-all duration-300 group-hover:text-black">
                  <domain.icon className="h-6 w-6" />
                </div>
                <h4 className="mb-2 text-lg font-bold text-white">
                  {domain.name}
                </h4>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {domain.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative overflow-hidden border-t border-white/5 py-32">
        <div className="bg-primary/5 absolute inset-0 -mb-96 rounded-full blur-[150px]" />
        <div className="relative z-10 container mx-auto px-4">
          <motion.div
            {...fadeInUp}
            className="mx-auto max-w-4xl rounded-[40px] border border-white/10 bg-gradient-to-b from-white/[0.03] to-transparent p-12 text-center shadow-2xl backdrop-blur-xl sm:p-20"
          >
            <h2 className="mb-8 text-4xl leading-tight font-bold tracking-tighter sm:text-6xl">
              Pronto para <br />
              acelerar sua infra?
            </h2>
            <p className="text-muted-foreground mx-auto mb-12 max-w-2xl text-lg sm:text-xl">
              Junte-se a centenas de desenvolvedores que já utilizam o Cerne
              para escalar no Brasil sem comprometer a estabilidade.
            </p>

            <div className="flex flex-col items-center justify-center gap-6 sm:flex-row">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="w-full sm:w-auto"
              >
                <Link
                  href="/docs"
                  className={cn(
                    buttonVariants({ variant: 'default', size: 'lg' }),
                    'bg-primary text-primary-foreground shadow-primary/20 h-16 w-full rounded-2xl px-12 text-xl font-bold shadow-xl sm:w-auto'
                  )}
                >
                  Criar Instância Gratuita
                </Link>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="w-full sm:w-auto"
              >
                <Link
                  href="https://github.com/Jovinull/gateway-nacional"
                  target="_blank"
                  className={cn(
                    buttonVariants({ variant: 'outline', size: 'lg' }),
                    'h-16 w-full rounded-2xl border-white/10 px-12 text-xl font-bold hover:bg-white/5 sm:w-auto'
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
