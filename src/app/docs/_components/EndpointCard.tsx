import { Shield, Copy, Zap, RefreshCw, AlertTriangle, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import type { Endpoint } from "../data";

interface Props {
  endpoint: Endpoint;
}

export function EndpointCard({ endpoint }: Props) {
  return (
    <div className="space-y-8">
      {/* Entity Sub-header */}
      <div className="flex items-center gap-4">
        <div className="h-px flex-1 bg-white/5" />
        <div className="flex flex-col items-center gap-2 bg-background px-4">
          <h3 className="text-sm font-bold font-mono text-primary uppercase tracking-[0.3em]">
            [ {endpoint.title} ]
          </h3>
          {endpoint.requires && (
            <div
              className={cn(
                "flex items-center gap-1.5 py-1 px-2 rounded-md",
                endpoint.requires.isOptional
                  ? "bg-blue-500/10 border border-blue-500/20"
                  : "bg-red-500/10 border border-red-500/20"
              )}
            >
              <Shield
                className={cn(
                  "w-3 h-3",
                  endpoint.requires.isOptional ? "text-blue-400" : "text-red-500"
                )}
              />
              <span
                className={cn(
                  "text-[9px] font-bold uppercase tracking-tighter",
                  endpoint.requires.isOptional ? "text-blue-400" : "text-red-500"
                )}
              >
                {endpoint.requires.isOptional
                  ? "Configuração Opcional"
                  : "Requisição Autenticada"}
              </span>
            </div>
          )}
          {endpoint.badges && endpoint.badges.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-1.5 mt-1">
              {endpoint.badges.map((badge) => (
                <div
                  key={badge.label}
                  className={cn(
                    "flex items-center gap-1.5 py-1 px-2 rounded-md",
                    badge.tone === "official"
                      ? "bg-emerald-500/10 border border-emerald-500/20"
                      : "bg-blue-500/10 border border-blue-500/20"
                  )}
                >
                  <Shield
                    className={cn(
                      "w-3 h-3",
                      badge.tone === "official" ? "text-emerald-400" : "text-blue-400"
                    )}
                  />
                  <span
                    className={cn(
                      "text-[9px] font-bold uppercase tracking-tighter",
                      badge.tone === "official" ? "text-emerald-400" : "text-blue-400"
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

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-10 xl:gap-16 items-start">
        {/* Info Side */}
        <div>
          {endpoint.requires && (
            <div
              className={cn(
                "mb-6 p-4 rounded-xl border flex gap-3 items-start",
                endpoint.requires.isOptional
                  ? "bg-blue-500/5 border-blue-500/10"
                  : "bg-red-500/5 border-red-500/10"
              )}
            >
              {endpoint.requires.isOptional ? (
                <Info className="w-5 h-5 text-blue-400 shrink-0" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-red-500 shrink-0" />
              )}
              <div>
                <div
                  className={cn(
                    "text-xs font-bold uppercase tracking-widest mb-1",
                    endpoint.requires.isOptional ? "text-blue-400" : "text-red-500"
                  )}
                >
                  {endpoint.requires.isOptional
                    ? "Dica: Melhore a Resiliência"
                    : "Atenção: Configuração Necessária"}
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {endpoint.requires.isOptional
                    ? `Para garantir o fallback direto na CBL em caso de falha dos outros provedores, configure a variável `
                    : `Para o funcionamento deste endpoint, configure a variável `}
                  <code
                    className={cn(
                      "font-bold",
                      endpoint.requires.isOptional ? "text-blue-300" : "text-red-400"
                    )}
                  >
                    {endpoint.requires.env}
                  </code>{" "}
                  no seu ambiente.
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-6">
            <Badge className="bg-primary text-black font-black font-mono px-2 sm:px-3 py-1 text-[10px] sm:text-[11px] rounded-md">
              {endpoint.method}
            </Badge>
            <code className="text-xs sm:text-sm font-mono font-bold text-white/90 bg-white/5 px-2 sm:px-3 py-1 rounded-md border border-white/10 break-all">
              {endpoint.path}
            </code>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6 tracking-tight">
            Visão Geral
          </h2>
          <p className="text-sm sm:text-lg text-muted-foreground mb-8 leading-relaxed">
            {endpoint.description}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10 sm:mb-12">
            <div className="p-4 sm:p-5 rounded-xl bg-white/[0.02] border border-white/5">
              <div className="text-[10px] font-bold text-primary uppercase tracking-widest mb-3 flex items-center gap-2">
                <Zap className="w-3 h-3" /> Estratégia
              </div>
              <div className="text-sm sm:text-base text-white font-bold">
                {endpoint.strategy}
              </div>
              <div className="text-[10px] sm:text-xs text-muted-foreground mt-1">
                {endpoint.cache}
              </div>
            </div>
            <div className="p-4 sm:p-5 rounded-xl bg-white/[0.02] border border-white/5">
              <div className="text-[10px] font-bold text-primary uppercase tracking-widest mb-3 flex items-center gap-2">
                <RefreshCw className="w-3 h-3" /> Provedores
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {endpoint.providers.map((p) => (
                  <Badge
                    key={p}
                    variant="secondary"
                    className="bg-white/5 text-[8px] sm:text-[9px] hover:bg-white/10 border-white/5"
                  >
                    {p}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6 overflow-x-auto">
            <div className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
              Parâmetros
            </div>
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
                      <td className="px-4 sm:px-6 py-4 font-mono font-bold text-primary">
                        {param.name}
                      </td>
                      <td className="px-4 sm:px-6 py-4 font-mono text-[10px] sm:text-[11px] text-muted-foreground">
                        {param.type}
                      </td>
                      <td className="px-4 sm:px-6 py-4 text-gray-400 leading-relaxed">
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
        <div className="xl:sticky xl:top-28 space-y-6">
          <Card className="bg-[#080808] border-white/10 overflow-hidden shadow-2xl">
            <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-white/5 bg-white/5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[9px] sm:text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                  Request Inspector
                </span>
              </div>
              <Button
                size="icon"
                variant="ghost"
                className="h-7 w-7 sm:h-8 sm:w-8 text-muted-foreground hover:text-primary transition-colors"
              >
                <Copy className="w-3 h-3 sm:w-4 sm:h-4" />
              </Button>
            </div>

            <Tabs defaultValue="response">
              <div className="px-4 sm:px-6 py-2 border-b border-white/5 bg-white/[0.02]">
                <TabsList className="bg-transparent h-auto p-0 gap-4 sm:gap-6">
                  <TabsTrigger
                    value="response"
                    className="text-[9px] sm:text-[10px] font-bold p-0 pb-2 bg-transparent border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary rounded-none uppercase tracking-widest"
                  >
                    Response
                  </TabsTrigger>
                  <TabsTrigger
                    value="headers"
                    className="text-[9px] sm:text-[10px] font-bold p-0 pb-2 bg-transparent border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary rounded-none uppercase tracking-widest"
                  >
                    Headers
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent
                value="response"
                className="p-4 sm:p-6 m-0 bg-black/40 overflow-x-auto"
              >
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
    </div>
  );
}
