import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function SelfHostSection() {
  return (
    <div className="max-w-4xl">
      <header className="mb-12 sm:mb-16">
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight mb-4 sm:mb-6">
          Self-Host <span className="text-muted-foreground">Deploy</span>
        </h1>
        <p className="text-sm sm:text-xl text-muted-foreground leading-relaxed">
          O Cerne é desenhado para ser rodado em sua própria infraestrutura.
        </p>
      </header>

      <div className="space-y-10 sm:space-y-12">
        <section className="space-y-6">
          <h3 className="text-xl sm:text-2xl font-bold flex items-center gap-3">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary text-xs sm:text-sm font-black">
              1
            </div>
            Dependências
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 sm:p-6 rounded-2xl bg-white/[0.02] border border-white/5">
              <div className="font-bold mb-2 text-sm sm:text-base">Redis 7.0+</div>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Essencial para o RefreshAheadCache.
              </p>
            </div>
            <div className="p-4 sm:p-6 rounded-2xl bg-white/[0.02] border border-white/5">
              <div className="font-bold mb-2 text-sm sm:text-base">JDK 21 (LTS)</div>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Virtual Threads (Project Loom).
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <h3 className="text-xl sm:text-2xl font-bold flex items-center gap-3">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary text-xs sm:text-sm font-black">
              2
            </div>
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

        <section className="space-y-8">
          <h3 className="text-xl sm:text-2xl font-bold flex items-center gap-3">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary text-xs sm:text-sm font-black">
              3
            </div>
            Environment Variables
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                key: "GATEWAY_JURIDICO_SANCOES_CGU_API_KEY",
                desc: "Chave do Portal da Transparência para o módulo de Sanções (CEIS/CNEP).",
              },
              {
                key: "GATEWAY_SISAB_SIDECAR_URL",
                desc: "URL do container Python/Selenium para automação de certidões e SISAB.",
              },
              {
                key: "GATEWAY_FLARESOLVERR_URL",
                desc: "URL do FlareSolverr para bypass de Cloudflare em provedores governamentais.",
              },
              {
                key: "GATEWAY_CAPTCHA_SOLVER_KEY",
                desc: "Chave de API para resolução de captchas (CapSolver ou 2Captcha) nos portais BLL e BNC.",
              },
              {
                key: "SPRING_DATA_REDIS_HOST",
                desc: "Endereço do Redis para cache de alta performance e resiliência.",
              },
            ].map(({ key, desc }) => (
              <div
                key={key}
                className="p-4 sm:p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-primary/20 transition-colors"
              >
                <div className="font-bold mb-2 text-sm sm:text-base text-primary font-mono tracking-tighter">
                  {key}
                </div>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-8">
          <h3 className="text-xl sm:text-2xl font-bold flex items-center gap-3">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary text-xs sm:text-sm font-black">
              4
            </div>
            Configuração de API Keys e Tokens
          </h3>
          <p className="text-sm sm:text-base text-muted-foreground mb-6">
            Alguns provedores exigem autenticação explícita. Configure as chaves abaixo no seu
            arquivo <code className="text-primary">.env</code> ou no bloco de ambiente do Docker
            Compose.
          </p>
          <div className="border border-white/5 rounded-xl overflow-hidden bg-white/[0.01]">
            <table className="w-full text-xs sm:text-sm text-left">
              <thead className="bg-white/5 text-muted-foreground font-medium">
                <tr>
                  <th className="px-4 sm:px-6 py-3">Serviço / Provedor</th>
                  <th className="px-4 sm:px-6 py-3">Variável de Ambiente</th>
                  <th className="px-4 sm:px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {[
                  { service: "CGU / Transparência", env: "GATEWAY_JURIDICO_SANCOES_CGU_API_KEY", required: true },
                  { service: "DataJud / CNJ", env: "GATEWAY_JURIDICO_PROCESSOS_DATAJUD_API_KEY", required: false },
                  { service: "Keplaca (Placa Fallback)", env: "GATEWAY_PLACA_KEPLACA_TOKEN", required: false },
                  { service: "CBL (ISBN)", env: "GATEWAY_ISBN_CBL_API_KEY", required: false },
                  { service: "FlareSolverr (Sidecar)", env: "GATEWAY_FLARESOLVERR_URL", required: true },
                  { service: "Captcha Solver", env: "GATEWAY_CAPTCHA_SOLVER_KEY", required: false },
                ].map(({ service, env, required }) => (
                  <tr key={env} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-4 sm:px-6 py-4 font-bold">{service}</td>
                    <td className="px-4 sm:px-6 py-4 font-mono text-primary">{env}</td>
                    <td className="px-4 sm:px-6 py-4">
                      {required ? (
                        <Badge className="bg-red-500/10 text-red-500 border-red-500/20">
                          Obrigatório
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-muted-foreground border-white/10">
                          Opcional
                        </Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
