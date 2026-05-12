'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  Coffee,
  Star,
  GitPullRequest,
  ArrowRight,
  Heart,
  Copy,
} from 'lucide-react';
import { Github } from '@/components/icons/Github';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export default function ApoiePage() {
  const pixKey = 'ffbf871f-5d47-4337-b069-856ef619a4d9';
  const githubUrl = 'https://github.com/Jovinull/gateway-nacional';

  const copyToClipboard = () => {
    navigator.clipboard.writeText(pixKey);
    // In a real app, we'd add a toast notification here
  };

  return (
    <div className="bg-background bg-grid selection:bg-primary/30 flex min-h-screen flex-col overflow-x-hidden px-4 pt-32 pb-24">
      <div className="bg-noise pointer-events-none fixed inset-0 z-50" />

      <div className="relative z-10 container mx-auto max-w-5xl">
        <header className="mb-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Badge
              variant="outline"
              className="border-primary/20 text-primary bg-primary/5 mb-6 rounded-full px-4 py-1 font-mono text-xs tracking-widest uppercase"
            >
              Open Source Initiative
            </Badge>
            <h1 className="mb-8 bg-gradient-to-b from-white to-white/40 bg-clip-text text-4xl leading-[1.1] font-bold tracking-tighter text-transparent sm:text-6xl md:text-7xl">
              100% Free. <br />
              <span className="text-primary text-glow">100% Open Source.</span>
            </h1>
            <p className="text-muted-foreground mx-auto max-w-3xl text-lg leading-relaxed sm:text-xl">
              O Cerne é e sempre será gratuito para self-host. Mas se este
              gateway está salvando o tempo (e os recursos) da sua
              infraestrutura, considere apoiar um dev cabeçudo do nordeste a
              manter o projeto vivo!
            </p>
          </motion.div>
        </header>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-8">
          {/* Card 1: O Cafezinho */}
          <Card className="hover:border-primary/20 group border-white/5 bg-[#0a0a0a] transition-all">
            <CardHeader className="p-8 pb-0">
              <div className="bg-primary/10 text-primary mb-6 flex h-12 w-12 items-center justify-center rounded-2xl transition-transform group-hover:scale-110">
                <Coffee className="h-6 w-6" />
              </div>
              <CardTitle className="text-2xl font-bold tracking-tight">
                O Cafezinho
              </CardTitle>
            </CardHeader>
            <CardContent className="flex h-[300px] flex-col justify-between p-8 pt-4">
              <p className="text-muted-foreground text-sm leading-relaxed">
                Apoio financeiro direto para manter os servidores, pagar os
                energéticos e garantir que as atualizações não parem. Qualquer
                valor é um incentivo gigante.
              </p>

              <div className="mt-8 space-y-4">
                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-black p-4">
                  <code className="text-primary mr-2 truncate font-mono text-xs">
                    {pixKey}
                  </code>
                  <Button
                    size="icon-xs"
                    variant="ghost"
                    onClick={copyToClipboard}
                    className="hover:text-primary shrink-0"
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
                <Button className="bg-primary group/btn h-10 w-full font-bold text-black">
                  Revelar QR Code{' '}
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Card 2: O Hype */}
          <Card className="hover:border-primary/20 group border-white/5 bg-[#0a0a0a] transition-all">
            <CardHeader className="p-8 pb-0">
              <div className="bg-primary/10 text-primary mb-6 flex h-12 w-12 items-center justify-center rounded-2xl transition-transform group-hover:scale-110">
                <Star className="h-6 w-6" />
              </div>
              <CardTitle className="text-2xl font-bold tracking-tight">
                O Hype
              </CardTitle>
            </CardHeader>
            <CardContent className="flex h-[300px] flex-col justify-between p-8 pt-4">
              <p className="text-muted-foreground text-sm leading-relaxed">
                Grana tá curta? Sem problemas! Deixar uma estrela no nosso
                repositório ajuda o projeto a ganhar relevância nacional e atrai
                novos contribuidores.
              </p>

              <div className="mt-8">
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ variant: 'outline' }),
                    'border-primary/20 text-primary hover:bg-primary/10 flex h-12 w-full items-center justify-center gap-2 font-bold'
                  )}
                >
                  <Github className="h-4 w-4" />
                  Dar Estrela no GitHub
                </a>
              </div>
            </CardContent>
          </Card>

          {/* Card 3: A Mão na Massa */}
          <Card className="hover:border-primary/20 group border-white/5 bg-[#0a0a0a] transition-all">
            <CardHeader className="p-8 pb-0">
              <div className="bg-primary/10 text-primary mb-6 flex h-12 w-12 items-center justify-center rounded-2xl transition-transform group-hover:scale-110">
                <GitPullRequest className="h-6 w-6" />
              </div>
              <CardTitle className="text-2xl font-bold tracking-tight">
                Mão na Massa
              </CardTitle>
            </CardHeader>
            <CardContent className="flex h-[300px] flex-col justify-between p-8 pt-4">
              <p className="text-muted-foreground text-sm leading-relaxed">
                Encontrou um bug ou quer adicionar um fallback novo no back-end
                Spring Boot? O código é nosso. Abra uma issue ou mande seu PR!
              </p>

              <div className="mt-8">
                <a
                  href={`${githubUrl}/pulls`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ variant: 'outline' }),
                    'flex h-12 w-full items-center justify-center gap-2 border-white/10 font-bold text-white hover:bg-white/5'
                  )}
                >
                  Contribuir com Código
                </a>
              </div>
            </CardContent>
          </Card>
        </div>

        <footer className="mt-32 text-center">
          <div className="text-muted-foreground inline-flex items-center gap-2 rounded-full border border-white/5 bg-white/[0.02] px-6 py-3 text-sm">
            Feito com <Heart className="h-4 w-4 fill-red-500 text-red-500" />{' '}
            por devs para devs.
          </div>
        </footer>
      </div>
    </div>
  );
}
