import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export function SelfHostSection() {
  return (
    <div className="max-w-4xl">
      <header className="mb-12 sm:mb-16">
        <h1 className="mb-4 text-3xl font-bold tracking-tight sm:mb-6 sm:text-5xl">
          Self-Host <span className="text-muted-foreground">Deploy</span>
        </h1>
        <p className="text-muted-foreground text-sm leading-relaxed sm:text-xl">
          O Cerne é desenhado para ser rodado em sua própria infraestrutura.
        </p>
      </header>

      <div className="space-y-10 sm:space-y-12">
        <section className="space-y-6">
          <h3 className="flex items-center gap-3 text-xl font-bold sm:text-2xl">
            <div className="bg-primary/10 text-primary flex h-7 w-7 items-center justify-center rounded-lg text-xs font-black sm:h-8 sm:w-8 sm:text-sm">
              1
            </div>
            Dependências
          </h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-4 sm:p-6">
              <div className="mb-2 text-sm font-bold sm:text-base">
                Redis 7.0+
              </div>
              <p className="text-muted-foreground text-xs sm:text-sm">
                Essencial para o RefreshAheadCache.
              </p>
            </div>
            <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-4 sm:p-6">
              <div className="mb-2 text-sm font-bold sm:text-base">
                JDK 21 (LTS)
              </div>
              <p className="text-muted-foreground text-xs sm:text-sm">
                Virtual Threads (Project Loom).
              </p>
            </div>
            <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-4 sm:p-6">
              <div className="mb-2 text-sm font-bold sm:text-base">
                PostgreSQL 16+{' '}
                <span className="text-muted-foreground text-[10px] font-normal">
                  (opcional)
                </span>
              </div>
              <p className="text-muted-foreground text-xs sm:text-sm">
                Store analítico dedicado do módulo Inteligência de Licitações
                (cruzamento Licitações↔Empresas). Sobe junto no Docker Compose
                (serviço <code className="text-primary">db</code>, com pg_trgm).
                Só é necessário com{' '}
                <code className="text-primary">
                  GATEWAY_LIC_INTEL_ENABLED=true
                </code>
                .
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <h3 className="flex items-center gap-3 text-xl font-bold sm:text-2xl">
            <div className="bg-primary/10 text-primary flex h-7 w-7 items-center justify-center rounded-lg text-xs font-black sm:h-8 sm:w-8 sm:text-sm">
              2
            </div>
            Docker Compose
          </h3>
          <Card className="border-white/10 bg-[#080808]">
            <div className="p-4 sm:p-6">
              <pre className="overflow-x-auto font-mono text-[10px] leading-relaxed text-emerald-400 sm:text-xs">
                {`services:
  api:
    image: cernebr/gateway:latest
    depends_on: [redis, db]
    environment:
      - SPRING_DATA_REDIS_HOST=redis
      - CERNE_RESILIENCE_TIMEOUT=150ms
      # Inteligência de Licitações (opt-in) — aponta para o Postgres 'db'
      - GATEWAY_LIC_INTEL_ENABLED=true
      - LIC_INTEL_DB_URL=jdbc:postgresql://db:5432/cerne_intel
      - LIC_INTEL_DB_USER=cerne
      - LIC_INTEL_DB_PASS=cerne
  redis:
    image: redis:7-alpine
  db: # Postgres dedicado da Inteligência (pg_trgm habilitado no init)
    image: postgres:16-alpine
    environment:
      - POSTGRES_DB=cerne_intel
      - POSTGRES_USER=cerne
      - POSTGRES_PASSWORD=cerne`}
              </pre>
            </div>
          </Card>
        </section>

        <section className="space-y-8">
          <h3 className="flex items-center gap-3 text-xl font-bold sm:text-2xl">
            <div className="bg-primary/10 text-primary flex h-7 w-7 items-center justify-center rounded-lg text-xs font-black sm:h-8 sm:w-8 sm:text-sm">
              3
            </div>
            Environment Variables
          </h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {[
              {
                key: 'GATEWAY_JURIDICO_SANCOES_CGU_API_KEY',
                desc: 'Chave do Portal da Transparência para o módulo de Sanções (CEIS/CNEP).',
              },
              {
                key: 'GATEWAY_SISAB_SIDECAR_URL',
                desc: 'URL do container Python/Selenium para automação de certidões e SISAB.',
              },
              {
                key: 'GATEWAY_FLARESOLVERR_URL',
                desc: 'URL do FlareSolverr para bypass de Cloudflare em provedores governamentais.',
              },
              {
                key: 'GATEWAY_CAPTCHA_SOLVER_KEY',
                desc: 'Chave de API para resolução de captchas (CapSolver ou 2Captcha) nos portais BLL e BNC.',
              },
              {
                key: 'SPRING_DATA_REDIS_HOST',
                desc: 'Endereço do Redis para cache de alta performance e resiliência.',
              },
              {
                key: 'GATEWAY_LIC_INTEL_ENABLED',
                desc: 'Liga o módulo Inteligência de Licitações (cruzamento Licitações↔Empresas). OPT-IN (default false); requer o serviço Postgres "db".',
              },
              {
                key: 'LIC_INTEL_DB_URL',
                desc: 'JDBC do Postgres dedicado (ex: jdbc:postgresql://db:5432/cerne_intel). Acompanha LIC_INTEL_DB_USER e LIC_INTEL_DB_PASS.',
              },
              {
                key: 'GATEWAY_LIC_INTEL_ENRICH_ENABLED',
                desc: 'Liga o worker assíncrono de backfill que preenche CNAE/IBGE das empresas em background, rate-limited (não estoura os providers de CNPJ).',
              },
              {
                key: 'GATEWAY_LIC_INTEL_SEED_ENABLED',
                desc: 'OPT-IN: no boot, roda uma carga dirigida (ETL) do município LIC_INTEL_SEED_MUNICIPIO (default 2800308 = Aracaju). Ingestão completa é lenta — paralelizada por item com Virtual Threads.',
              },
            ].map(({ key, desc }) => (
              <div
                key={key}
                className="hover:border-primary/20 rounded-2xl border border-white/5 bg-white/[0.02] p-4 transition-colors sm:p-6"
              >
                <div className="text-primary mb-2 font-mono text-sm font-bold tracking-tighter sm:text-base">
                  {key}
                </div>
                <p className="text-muted-foreground text-xs leading-relaxed sm:text-sm">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-8">
          <h3 className="flex items-center gap-3 text-xl font-bold sm:text-2xl">
            <div className="bg-primary/10 text-primary flex h-7 w-7 items-center justify-center rounded-lg text-xs font-black sm:h-8 sm:w-8 sm:text-sm">
              4
            </div>
            Configuração de API Keys e Tokens
          </h3>
          <p className="text-muted-foreground mb-6 text-sm sm:text-base">
            Alguns provedores exigem autenticação explícita. Configure as chaves
            abaixo no seu arquivo <code className="text-primary">.env</code> ou
            no bloco de ambiente do Docker Compose.
          </p>
          <div className="overflow-hidden rounded-xl border border-white/5 bg-white/[0.01]">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="text-muted-foreground bg-white/5 font-medium">
                <tr>
                  <th className="px-4 py-3 sm:px-6">Serviço / Provedor</th>
                  <th className="px-4 py-3 sm:px-6">Variável de Ambiente</th>
                  <th className="px-4 py-3 sm:px-6">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {[
                  {
                    service: 'CGU / Transparência',
                    env: 'GATEWAY_JURIDICO_SANCOES_CGU_API_KEY',
                    required: true,
                  },
                  {
                    service: 'DataJud / CNJ',
                    env: 'GATEWAY_JURIDICO_PROCESSOS_DATAJUD_API_KEY',
                    required: false,
                  },
                  {
                    service: 'Keplaca (Placa Fallback)',
                    env: 'GATEWAY_PLACA_KEPLACA_TOKEN',
                    required: false,
                  },
                  {
                    service: 'CBL (ISBN)',
                    env: 'GATEWAY_ISBN_CBL_API_KEY',
                    required: false,
                  },
                  {
                    service: 'FlareSolverr (Sidecar)',
                    env: 'GATEWAY_FLARESOLVERR_URL',
                    required: true,
                  },
                  {
                    service: 'Captcha Solver',
                    env: 'GATEWAY_CAPTCHA_SOLVER_KEY',
                    required: false,
                  },
                ].map(({ service, env, required }) => (
                  <tr
                    key={env}
                    className="transition-colors hover:bg-white/[0.02]"
                  >
                    <td className="px-4 py-4 font-bold sm:px-6">{service}</td>
                    <td className="text-primary px-4 py-4 font-mono sm:px-6">
                      {env}
                    </td>
                    <td className="px-4 py-4 sm:px-6">
                      {required ? (
                        <Badge className="border-red-500/20 bg-red-500/10 text-red-500">
                          Obrigatório
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="text-muted-foreground border-white/10"
                        >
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
