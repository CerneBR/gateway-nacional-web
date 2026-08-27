import {
  Shield,
  Copy,
  Zap,
  RefreshCw,
  AlertTriangle,
  Info,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import type { Endpoint } from '../data';

interface Props {
  endpoint: Endpoint;
}

export function EndpointCard({ endpoint }: Props) {
  return (
    <div className="space-y-8">
      {/* Entity Sub-header */}
      <div className="flex items-center gap-4">
        <div className="h-px flex-1 bg-white/5" />
        <div className="bg-background flex flex-col items-center gap-2 px-4">
          <h3 className="text-primary font-mono text-sm font-bold tracking-[0.3em] uppercase">
            [ {endpoint.title} ]
          </h3>
          {endpoint.requires && (
            <div
              className={cn(
                'flex items-center gap-1.5 rounded-md px-2 py-1',
                endpoint.requires.isOptional
                  ? 'border border-blue-500/20 bg-blue-500/10'
                  : 'border border-red-500/20 bg-red-500/10'
              )}
            >
              <Shield
                className={cn(
                  'h-3 w-3',
                  endpoint.requires.isOptional
                    ? 'text-blue-400'
                    : 'text-red-500'
                )}
              />
              <span
                className={cn(
                  'text-[9px] font-bold tracking-tighter uppercase',
                  endpoint.requires.isOptional
                    ? 'text-blue-400'
                    : 'text-red-500'
                )}
              >
                {endpoint.requires.isOptional
                  ? 'Configuração Opcional'
                  : 'Requisição Autenticada'}
              </span>
            </div>
          )}
          {endpoint.badges && endpoint.badges.length > 0 && (
            <div className="mt-1 flex flex-wrap items-center justify-center gap-1.5">
              {endpoint.badges.map((badge) => (
                <div
                  key={badge.label}
                  className={cn(
                    'flex items-center gap-1.5 rounded-md px-2 py-1',
                    badge.tone === 'official'
                      ? 'border border-emerald-500/20 bg-emerald-500/10'
                      : badge.tone === 'warning'
                        ? 'border border-amber-500/30 bg-amber-500/10'
                        : 'border border-blue-500/20 bg-blue-500/10'
                  )}
                >
                  {badge.tone === 'warning' ? (
                    <AlertTriangle className="h-3 w-3 text-amber-400" />
                  ) : (
                    <Shield
                      className={cn(
                        'h-3 w-3',
                        badge.tone === 'official'
                          ? 'text-emerald-400'
                          : 'text-blue-400'
                      )}
                    />
                  )}
                  <span
                    className={cn(
                      'text-[9px] font-bold tracking-tighter uppercase',
                      badge.tone === 'official'
                        ? 'text-emerald-400'
                        : badge.tone === 'warning'
                          ? 'text-amber-400'
                          : 'text-blue-400'
                    )}
                  >
                    {badge.label}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="h-px flex-1 bg-white/5" />
      </div>

      <div className="grid grid-cols-1 items-start gap-10 xl:grid-cols-2 xl:gap-16">
        {/* Info Side */}
        <div>
          {endpoint.requires && (
            <div
              className={cn(
                'mb-6 flex items-start gap-3 rounded-xl border p-4',
                endpoint.requires.isOptional
                  ? 'border-blue-500/10 bg-blue-500/5'
                  : 'border-red-500/10 bg-red-500/5'
              )}
            >
              {endpoint.requires.isOptional ? (
                <Info className="h-5 w-5 shrink-0 text-blue-400" />
              ) : (
                <AlertTriangle className="h-5 w-5 shrink-0 text-red-500" />
              )}
              <div>
                <div
                  className={cn(
                    'mb-1 text-xs font-bold tracking-widest uppercase',
                    endpoint.requires.isOptional
                      ? 'text-blue-400'
                      : 'text-red-500'
                  )}
                >
                  {endpoint.requires.isOptional
                    ? 'Dica: Melhore a Resiliência'
                    : 'Atenção: Configuração Necessária'}
                </div>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  {endpoint.requires.isOptional
                    ? `Para garantir o fallback direto na CBL em caso de falha dos outros provedores, configure a variável `
                    : `Para o funcionamento deste endpoint, configure a variável `}
                  <code
                    className={cn(
                      'font-bold',
                      endpoint.requires.isOptional
                        ? 'text-blue-300'
                        : 'text-red-400'
                    )}
                  >
                    {endpoint.requires.env}
                  </code>{' '}
                  no seu ambiente.
                </p>
              </div>
            </div>
          )}

          <div className="mb-6 flex flex-wrap items-center gap-2 sm:gap-3">
            <Badge className="bg-primary rounded-md px-2 py-1 font-mono text-[10px] font-black text-black sm:px-3 sm:text-[11px]">
              {endpoint.method}
            </Badge>
            <code className="rounded-md border border-white/10 bg-white/5 px-2 py-1 font-mono text-xs font-bold break-all text-white/90 sm:px-3 sm:text-sm">
              {endpoint.path}
            </code>
          </div>

          <h2 className="mb-4 text-2xl font-bold tracking-tight sm:mb-6 sm:text-3xl">
            Visão Geral
          </h2>
          <p className="text-muted-foreground mb-8 text-sm leading-relaxed sm:text-lg">
            {endpoint.description}
          </p>

          <div className="mb-10 grid grid-cols-1 gap-4 sm:mb-12 sm:grid-cols-2">
            <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4 sm:p-5">
              <div className="text-primary mb-3 flex items-center gap-2 text-[10px] font-bold tracking-widest uppercase">
                <Zap className="h-3 w-3" /> Estratégia
              </div>
              <div className="text-sm font-bold text-white sm:text-base">
                {endpoint.strategy}
              </div>
              <div className="text-muted-foreground mt-1 text-[10px] sm:text-xs">
                {endpoint.cache}
              </div>
            </div>
            <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4 sm:p-5">
              <div className="text-primary mb-3 flex items-center gap-2 text-[10px] font-bold tracking-widest uppercase">
                <RefreshCw className="h-3 w-3" /> Provedores
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {endpoint.providers.map((p) => (
                  <Badge
                    key={p}
                    variant="secondary"
                    className="border-white/5 bg-white/5 text-[8px] hover:bg-white/10 sm:text-[9px]"
                  >
                    {p}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6 overflow-x-auto">
            <div className="text-muted-foreground text-xs font-bold tracking-widest uppercase">
              Parâmetros
            </div>
            <div className="min-w-[500px] rounded-xl border border-white/5 xl:min-w-0">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="text-muted-foreground bg-white/5 font-medium">
                  <tr>
                    <th className="px-4 py-3 sm:px-6">Nome</th>
                    <th className="px-4 py-3 sm:px-6">Tipo</th>
                    <th className="px-4 py-3 sm:px-6">Descrição</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {endpoint.params.map((param, pi) => (
                    <tr
                      key={pi}
                      className="transition-colors hover:bg-white/[0.01]"
                    >
                      <td className="text-primary px-4 py-4 font-mono font-bold sm:px-6">
                        {param.name}
                      </td>
                      <td className="text-muted-foreground px-4 py-4 font-mono text-[10px] sm:px-6 sm:text-[11px]">
                        {param.type}
                      </td>
                      <td className="px-4 py-4 leading-relaxed text-gray-400 sm:px-6">
                        {param.description}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Console Side */}
        <div className="space-y-6 xl:sticky xl:top-28">
          <Card className="overflow-hidden border-white/10 bg-[#080808] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/5 bg-white/5 px-4 py-3 sm:px-6 sm:py-4">
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground text-[9px] font-bold tracking-widest uppercase sm:text-[10px]">
                  Request Inspector
                </span>
              </div>
              <Button
                size="icon"
                variant="ghost"
                className="text-muted-foreground hover:text-primary h-7 w-7 transition-colors sm:h-8 sm:w-8"
              >
                <Copy className="h-3 w-3 sm:h-4 sm:w-4" />
              </Button>
            </div>

            <Tabs defaultValue="response">
              <div className="border-b border-white/5 bg-white/[0.02] px-4 py-2 sm:px-6">
                <TabsList className="h-auto gap-4 bg-transparent p-0 sm:gap-6">
                  <TabsTrigger
                    value="response"
                    className="data-[state=active]:border-primary data-[state=active]:text-primary rounded-none border-b-2 border-transparent bg-transparent p-0 pb-2 text-[9px] font-bold tracking-widest uppercase sm:text-[10px]"
                  >
                    Response
                  </TabsTrigger>
                  <TabsTrigger
                    value="headers"
                    className="data-[state=active]:border-primary data-[state=active]:text-primary rounded-none border-b-2 border-transparent bg-transparent p-0 pb-2 text-[9px] font-bold tracking-widest uppercase sm:text-[10px]"
                  >
                    Headers
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent
                value="response"
                className="m-0 overflow-x-auto bg-black/40 p-4 sm:p-6"
              >
                <pre className="font-mono text-xs leading-relaxed text-emerald-400 sm:text-sm">
                  <code>{JSON.stringify(endpoint.response, null, 2)}</code>
                </pre>
              </TabsContent>

              <TabsContent
                value="headers"
                className="m-0 bg-black/40 p-4 sm:p-6"
              >
                <div className="space-y-2 font-mono text-[10px] sm:text-xs">
                  {Object.entries(endpoint.headers).map(([key, value]) => (
                    <div key={key} className="flex gap-2">
                      <span className="text-muted-foreground min-w-[100px]">
                        {key}:
                      </span>
                      <span className="text-primary font-bold break-all">
                        {value}
                      </span>
                    </div>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </Card>
        </div>
      </div>
    </div>
  );
}
