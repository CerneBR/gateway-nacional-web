import { AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export function ErrorHandlingSection() {
  return (
    <section className="mt-24 sm:mt-40 pt-12 sm:pt-20 border-t border-white/5">
      <div className="flex items-center gap-3 mb-6 sm:mb-8">
        <AlertTriangle className="w-5 h-5 sm:w-6 sm:h-6 text-red-500" />
        <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">
          Erros & Status Codes
        </h2>
      </div>
      <p className="text-sm sm:text-lg text-muted-foreground mb-8 sm:mb-12 max-w-3xl leading-relaxed">
        Padrão <code className="text-white">RFC 7807</code> para reportar falhas críticas.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
        <Card className="bg-card border-red-500/10">
          <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 pb-4">
            <div className="font-bold text-red-500 font-mono tracking-tighter text-xs sm:text-sm">
              HTTP 503 SERVICE UNAVAILABLE
            </div>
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
            <div className="font-bold text-white font-mono tracking-tighter text-xs sm:text-sm">
              HTTP 404 NOT FOUND
            </div>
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
