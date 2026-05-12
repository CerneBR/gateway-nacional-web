import { AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

export function ErrorHandlingSection() {
  return (
    <section className="mt-24 border-t border-white/5 pt-12 sm:mt-40 sm:pt-20">
      <div className="mb-6 flex items-center gap-3 sm:mb-8">
        <AlertTriangle className="h-5 w-5 text-red-500 sm:h-6 sm:w-6" />
        <h2 className="text-2xl font-bold tracking-tight sm:text-4xl">
          Erros & Status Codes
        </h2>
      </div>
      <p className="text-muted-foreground mb-8 max-w-3xl text-sm leading-relaxed sm:mb-12 sm:text-lg">
        Padrão <code className="text-white">RFC 7807</code> para reportar falhas
        críticas.
      </p>

      <div className="grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-2">
        <Card className="bg-card border-red-500/10">
          <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 pb-4">
            <div className="font-mono text-xs font-bold tracking-tighter text-red-500 sm:text-sm">
              HTTP 503 SERVICE UNAVAILABLE
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <pre className="overflow-x-auto rounded-lg bg-black/40 p-4 font-mono text-[10px] text-red-400 sm:text-xs">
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
            <div className="font-mono text-xs font-bold tracking-tighter text-white sm:text-sm">
              HTTP 404 NOT FOUND
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <pre className="overflow-x-auto rounded-lg bg-black/40 p-4 font-mono text-[10px] text-gray-400 sm:text-xs">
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
