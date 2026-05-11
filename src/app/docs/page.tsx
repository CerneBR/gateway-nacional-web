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
  Landmark,
  Copy,
  Terminal,
  BookOpen,
  Server,
  Zap,
  RefreshCw,
  AlertTriangle,
  Info,
  ChevronDown
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { Footer } from "@/components/Footer";

const domains = [
  { id: "cadastral", name: "Cadastral", icon: Database, color: "text-blue-400" },
  { id: "financeiro", name: "Financeiro", icon: CreditCard, color: "text-emerald-400" },
  { id: "veicular", name: "Veicular", icon: Truck, color: "text-orange-400" },
  { id: "fiscal", name: "Fiscal", icon: FileCode, color: "text-purple-400" },
  { id: "juridico", name: "Jurídico", icon: Scale, color: "text-red-400" },
  { id: "licitacoes", name: "Licitações / GovTech", icon: Landmark, color: "text-amber-400" },
  { id: "saude", name: "Saúde", icon: Activity, color: "text-pink-400" },
  { id: "operacional", name: "Operacional", icon: Globe, color: "text-cyan-400" },
  { id: "insights", name: "Insights B2B", icon: Zap, color: "text-yellow-400" },
  { id: "deploy", name: "Self-Host Deploy", icon: Server, color: "text-white" },
];

interface Endpoint {
  title: string;
  method: string;
  path: string;
  strategy: string;
  cache: string;
  providers: string[];
  description: string;
  params: { name: string; type: string; description: string }[];
  headers: Record<string, string>;
  response: any;
  requires?: { env: string; label: string; isOptional?: boolean };
  /** Selos de autoridade técnica/regulatória renderizados no sub-header. */
  badges?: { label: string; tone?: "official" | "info" }[];
}

const endpoints: Record<string, Endpoint[]> = {
  cadastral: [
    {
      title: "CEP (Endereçamento + Geocodificação)",
      method: "GET",
      path: "/api/v1/cep/{cep}",
      strategy: "Hedged Request + RAC + Geo Backfill em Cascata",
      cache: "Soft: 7d / Hard: 30d (resposta enriquecida)",
      providers: ["ViaCEP", "BrasilAPI v1", "AwesomeAPI (com lat/lng)", "BrasilAPI v2 (geo)", "OpenStreetMap-Nominatim"],
      badges: [
        { label: "Geocodificação Embutida", tone: "info" }
      ],
      description: "Consulta de endereços completos com corrida de provedores e geocodificação opcional integrada — sem necessidade de chamar Google Maps Geocoding na sequência. O endpoint permanece sob /api/v1/cep/{cep} (contrato preservado); o campo location é uma adição backward-compatible, nullable. Engine de Resiliência em DUAS camadas: (1) TIER 1 — endereço base via hedge paralelo entre ViaCEP, BrasilAPI v1 e AwesomeAPI; o primeiro a responder vence, os perdedores são cancelados. AwesomeAPI já devolve lat/lng nativamente para a maioria dos CEPs urbanos — quando vence o hedge, a geo vem grátis no caminho rápido. (2) TIER 2 — backfill de geocodificação em CASCATA (não hedge — Nominatim público é rate-limited 1 req/s e merece parcimônia): BrasilAPI v2 /api/cep/v2/{cep} primeiro (cache do lado deles, latência estável), Nominatim OSM direto como rede de proteção. A filtragem de coordenada replica a heurística da BrasilAPI: postcode exato 8 dígitos → precisão EXATA; prefixo 5 dígitos → precisão APROXIMADA (escala de bairro); sem match → location segue null. DEGRADAÇÃO GRACIOSA: se ambos providers de geo falharem (CB aberto, rate-limit, timeout), a resposta CEP é entregue SEM location ao invés de 503 — endereço é o core do contrato, geo é enriquecimento. Casos de uso típicos: roteirização (cálculo de frete por distância real, não geodésica), mapas em apps de delivery, geofencing de motoristas, anti-fraude (validar se endereço bate com IP/GPS do cliente em onboarding KYC). Resposta enriquecida (endereço + IBGE + geo) entra no cache 30d, então hits subsequentes não pagam Nominatim.",
      params: [
        { name: "cep", type: "string", description: "CEP de 8 dígitos numéricos (com ou sem hífen — sanitizado automaticamente)." }
      ],
      headers: { "X-Cache": "HIT", "X-Hedged-Winner": "AwesomeAPI", "X-Geo-Source": "AwesomeAPI", "ETag": "\"cep-01001000-v2\"" },
      response: {
        cep: "01001-000",
        logradouro: "Praça da Sé",
        complemento: "lado ímpar",
        bairro: "Sé",
        localidade: "São Paulo",
        uf: "SP",
        ibge: "3550308",
        localizacao: {
          latitude: -23.5505,
          longitude: -46.6333,
          precisao: "EXATA",
          fonte: "OpenStreetMap-Nominatim"
        }
      }
    },
    {
      title: "CNPJ (Cadastro de Empresas)",
      method: "GET",
      path: "/v1/cnpj/{cnpj}",
      strategy: "Hedged Request + RAC",
      cache: "Soft: 6h / Hard: 24h",
      providers: ["BrasilAPI", "ReceitaWS", "MinhaReceita"],
      description: "Dados cadastrais completos de empresas. Utiliza Refresh-Ahead para garantir que consultas recorrentes no dia útil sejam instantâneas.",
      params: [
        { name: "cnpj", type: "string", description: "CNPJ (14 dígitos numéricos)." }
      ],
      headers: { "X-Cache": "REVALIDATED" },
      response: {
        cnpj: "00000000000191",
        razao_social: "BANCO DO BRASIL S.A.",
        data_abertura: "1966-08-01",
        situacao: "ATIVA",
        natureza_juridica: "Sociedade Anônima Aberta",
        cnae_principal: "6422100"
      }
    },
    {
      title: "ISBN (Dados Bibliográficos)",
      method: "GET",
      path: "/v1/isbn/{isbn}",
      strategy: "Hedged Parallel",
      cache: "Soft: 90d / Hard: 365d",
      providers: ["BrasilAPI", "CBL", "Google Books", "Open Library"],
      description: "Consulta de dados bibliográficos por ISBN-10 ou ISBN-13. Enriquecimento de capas via Open Library e detalhamento local via CBL.",
      params: [
        { name: "isbn", type: "string", description: "ISBN-10 ou ISBN-13 (com ou sem hífens)." }
      ],
      requires: { env: "GATEWAY_ISBN_CBL_API_KEY", label: "CBL Key", isOptional: true },
      headers: { "X-Provider": "BrasilAPI", "X-Cache": "HIT" },
      response: {
        isbn: "9788532530803",
        title: "Harry Potter e a Pedra Filosofal",
        authors: ["J. K. Rowling"],
        publisher: "Rocco",
        year: 2017,
        page_count: 264,
        cover_url: "https://covers.openlibrary.org/b/isbn/9788532530803-L.jpg",
        provider: "BrasilAPI"
      }
    },
    {
      title: "CNAE (Classificação Econômica)",
      method: "GET",
      path: "/v1/cadastral/cnae/{codigo}",
      strategy: "Sequential Fallback",
      cache: "Hard: 30d",
      providers: ["IBGE", "Local Snapshot"],
      description: "Descrição oficial CONCLA para subclasses CNAE. Possui snapshot local de ~1.3k registros para garantir resiliência total.",
      params: [
        { name: "codigo", type: "string", description: "Código CNAE (7 dígitos)." }
      ],
      headers: { "X-Source": "Local" },
      response: {
        codigo: "6422100",
        descricao: "Bancos múltiplos, com carteira comercial"
      }
    },
    {
      title: "IBGE - Estados (UFs)",
      method: "GET",
      path: "/api/v1/cadastral/ibge/uf",
      strategy: "Cascata Hierárquica (Oficial → BrasilAPI)",
      cache: "Soft: 30d / Hard: 365d",
      providers: ["IBGE (Oficial)", "BrasilAPI"],
      description: "Lista as 27 unidades federativas. Prioriza o portal de serviços do IBGE; BrasilAPI entra como fallback automático para garantir disponibilidade em caso de downtime governamental.",
      params: [],
      headers: { "X-Cache": "HIT" },
      response: [
        {
          id: 35,
          sigla: "SP",
          nome: "São Paulo",
          regiao_sigla: "SE",
          regiao_nome: "Sudeste",
          capital: "São Paulo"
        }
      ]
    },
    {
      title: "IBGE - Detalhe UF",
      method: "GET",
      path: "/api/v1/cadastral/ibge/uf/{codeOrSigla}",
      strategy: "Cascata Hierárquica (Oficial → BrasilAPI)",
      cache: "Soft: 30d / Hard: 365d",
      providers: ["IBGE (Oficial)", "BrasilAPI"],
      description: "Detalhes de uma UF com estimativa populacional (best-effort). O fallback BrasilAPI já integra a população na resposta principal, evitando round-trips extras.",
      params: [
        { name: "codeOrSigla", type: "string", description: "Sigla (ex: SP) ou código IBGE (ex: 35)." }
      ],
      headers: { "X-Cache": "HIT" },
      response: {
        id: 35,
        sigla: "SP",
        nome: "São Paulo",
        regiao_sigla: "SE",
        regiao_nome: "Sudeste",
        capital: "São Paulo",
        populacao_estimada: 44411238,
        periodo: "2025"
      }
    },
    {
      title: "IBGE - Municípios",
      method: "GET",
      path: "/api/v1/cadastral/ibge/uf/{sigla}/municipios",
      strategy: "Tiered Hedge (Hedge Interno → BrasilAPI Fallback)",
      cache: "Soft: 30d / Hard: 365d",
      providers: ["IBGE (Oficial)", "DadosAbertosBR", "BrasilAPI"],
      description: "Hedge em paralelo entre IBGE-Gov e DadosAbertosBR (Tier 1). Caso ambos falhem, dispara fallback sequencial para BrasilAPI (Tier 2).",
      params: [
        { name: "sigla", type: "string", description: "Sigla da UF (2 letras)." }
      ],
      headers: { "X-Cache": "REVALIDATED", "X-Hedged-Winner": "IbgeGov" },
      response: [
        {
          nome: "SÃO PAULO",
          codigo_ibge: "3550308"
        }
      ]
    },
    {
      title: "DDD (ANATEL)",
      method: "GET",
      path: "/v1/cadastral/ddd/{ddd}",
      strategy: "Cascata Hierárquica (ANATEL → BrasilAPI)",
      cache: "Soft: 90d / Hard: 365d",
      providers: ["ANATEL (Oficial)", "BrasilAPI"],
      description: "Consulta oficial DDD -> UF e cidades. BrasilAPI atua como rede de proteção caso o snapshot da ANATEL não consiga ser carregado.",
      params: [
        { name: "ddd", type: "string", description: "Código de 2 dígitos (ex: 11)." }
      ],
      headers: { "X-Cache": "HIT" },
      response: {
        state: "SP",
        cities: ["SÃO PAULO", "OSASCO", "GUARULHOS"]
      }
    }
  ],
  financeiro: [
    {
      title: "Taxas & Indicadores",
      method: "GET",
      path: "/v1/financeiro/taxas/{sigla}",
      strategy: "Hedged Request",
      cache: "Hard: 1h",
      providers: ["BrasilAPI", "BCB SGS", "HG Brasil"],
      description: "Indicadores econômicos em tempo real (SELIC, CDI, IPCA, etc).",
      params: [
        { name: "sigla", type: "string", description: "Ex: selic, cdi, ipca." }
      ],
      headers: { "X-Cache": "HIT" },
      response: {
        nome: "SELIC",
        valor: 10.75,
        fonte: "Banco Central do Brasil"
      }
    },
    {
      title: "Bancos (Catálogo)",
      method: "GET",
      path: "/v1/bancos/{codigo}",
      strategy: "Sequential Fallback",
      cache: "Hard: 30d",
      providers: ["BrasilAPI", "Local BACEN Dump"],
      description: "Catálogo completo de bancos brasileiros (COMPE/ISPB).",
      params: [
        { name: "codigo", type: "string", description: "Código COMPE ou 'all' para lista completa." }
      ],
      headers: { "X-Cache": "HIT" },
      response: {
        ispb: "00000000",
        nome: "BANCO DO BRASIL S.A.",
        codigo: 1,
        fullName: "Banco do Brasil S.A."
      }
    },
    {
      title: "PIX (Participantes)",
      method: "GET",
      path: "/v1/financeiro/pix/participants",
      strategy: "Cascata Inteligente (BrasilAPI → BCB CSV)",
      cache: "Refresh-Ahead (6h/24h)",
      providers: ["BrasilAPI", "BCB (CSV Oficial)"],
      description: "Listagem completa de instituições participantes do arranjo PIX. Implementa retry retroativo de até 7 dias para garantir snapshot mesmo em feriados bancários.",
      params: [],
      headers: { "X-Source": "BCB", "X-Cache": "HIT" },
      response: {
        total: 856,
        data_referencia: "2026-05-09",
        fonte: "BrasilAPI",
        participantes: [
          {
            ispb: "00000000",
            nome: "BANCO DO BRASIL S.A.",
            nome_extenso: "BANCO DO BRASIL S.A.",
            inicio_operacao: "2020-11-03T09:30:00Z"
          }
        ]
      }
    },
    {
      title: "Câmbio — Catálogo de Moedas PTAX",
      method: "GET",
      path: "/api/v1/financeiro/cambio/moedas",
      strategy: "Hedged Request (Catálogo dinâmico BCB)",
      cache: "Hard: 30d (chave 'detail' em ptaxCatalog)",
      providers: ["BCB OLINDA (Oficial)", "BrasilAPI"],
      badges: [
        { label: "Dados Oficiais BCB (Olinda/PTAX)", tone: "official" }
      ],
      description: "Lista dinâmica de moedas publicadas pelo Banco Central no endpoint OData /odata/Moedas — a mesma fonte canônica que valida pares antes de cotações. Engine de Resiliência: hedge paralelo entre BCB OLINDA direto e BrasilAPI (proxy do mesmo endpoint); o primeiro a responder vence e o perdedor é cancelado para preservar quota. Cache em Redis com TTL de 30 dias absorve qualquer instabilidade transitória sem desync perceptível (o BCB atualiza o catálogo ~1× por ano). Útil para ERPs e dashboards que precisam montar drop-downs de moedas PTAX-elegíveis antes de chamar /cambio/{pares}.",
      params: [],
      headers: { "X-Cache": "HIT", "X-Hedged-Winner": "BCB-OLINDA-Moedas", "ETag": "\"ptax-detail-v1\"" },
      response: [
        { simbolo: "USD", nome: "Dólar dos Estados Unidos", tipoMoeda: "A" },
        { simbolo: "EUR", nome: "Euro", tipoMoeda: "B" },
        { simbolo: "GBP", nome: "Libra Esterlina", tipoMoeda: "A" },
        { simbolo: "JPY", nome: "Iene", tipoMoeda: "A" },
        { simbolo: "CHF", nome: "Franco Suíço", tipoMoeda: "A" },
        { simbolo: "CAD", nome: "Dólar Canadense", tipoMoeda: "A" },
        { simbolo: "AUD", nome: "Dólar Australiano", tipoMoeda: "B" },
        { simbolo: "ARS", nome: "Peso Argentino", tipoMoeda: "A" },
        { simbolo: "CNY", nome: "Yuan Chinês", tipoMoeda: "A" }
      ]
    },
    {
      title: "Câmbio (Cotação de Pares)",
      method: "GET",
      path: "/v1/financeiro/cambio/{pares}",
      strategy: "Tiered Hedge — PTAX → AwesomeAPI",
      cache: "Hard: 3 min (chave normalizada)",
      providers: ["BrasilAPI (PTAX)", "BCB Olinda (PTAX)", "AwesomeAPI"],
      badges: [
        { label: "Dados Oficiais PTAX (Banco Central)", tone: "official" }
      ],
      description: "Cotações com prioridade para o PTAX oficial do Banco Central (regulatório, fiscal, contábil). Tier 1: hedge entre BrasilAPI e BCB Olinda — vence o primeiro a responder. Tier 2: cascata para AwesomeAPI quando o par não é PTAX-elegível (cripto, cross-currency sem BRL) ou ambos providers oficiais estão indisponíveis. Suporta múltiplos pares separados por vírgula.",
      params: [
        { name: "pares", type: "string", description: "Ex: USD-BRL,EUR-BRL. PTAX cobre USD, EUR, GBP, JPY, CHF, CAD, AUD, DKK, NOK, SEK, ARS, MXN, TRY, ZAR, CNY, HKD vs BRL. Demais pares caem no AwesomeAPI." }
      ],
      headers: { "X-Cache": "MISS", "X-Tier": "PTAX" },
      response: [
        {
          moedaOriginal: "USD",
          moedaDestino: "BRL",
          valorCompra: 5.4521,
          valorVenda: 5.4527,
          variacao: null,
          dataHoraAtualizacao: "2026-05-09T13:11:01"
        }
      ]
    },
    {
      title: "Câmbio — PTAX Histórico por Data",
      method: "GET",
      path: "/api/v1/financeiro/cambio/{moeda}/{data}",
      strategy: "Cascata Hierárquica (BrasilAPI → BCB OLINDA)",
      cache: "Hard: 365d (cambioHistorico — fixings são frozen)",
      providers: ["BrasilAPI (PTAX)", "BCB OLINDA (PTAX Oficial)"],
      badges: [
        { label: "Dados Oficiais PTAX (Banco Central)", tone: "official" }
      ],
      description: "Devolve o 'Fechamento PTAX' oficial do BCB para uma moeda em uma data EXATA — sem retry retroativo. Para a cotação atual (D-1 com retrocesso automático), use /api/v1/financeiro/cambio/{pares}. Casos de uso típicos: cálculo de Imposto de Renda em operações em moeda estrangeira, conversão de valores em balanço contábil consolidado, auditoria de contratos com cláusula cambial, reemissão retroativa de NF-e que exige a PTAX da data efetiva da operação. Engine de Resiliência: cascata BrasilAPI → BCB OLINDA (deliberada, NÃO hedge — para distinguir 404 de 503). Três desfechos possíveis: (1) 200 com o boletim quando algum provider resolve; (2) 404 determinístico quando AMBOS confirmam que NÃO houve publicação na data (fim de semana, feriado bancário, data anterior ao início da PTAX para a moeda); (3) 503 quando pelo menos um provider está fora e a confirmação determinística é impossível. Cache hard-TTL 365d porque fixings antigos são, por definição, imutáveis — relatórios mensais/trimestrais batem o Redis e zero o upstream.",
      params: [
        { name: "moeda", type: "string", description: "Código ISO 3-4 letras em UPPERCASE (USD, EUR, GBP, JPY etc.). Deve constar em /cambio/moedas." },
        { name: "data", type: "string", description: "Data ISO yyyy-MM-dd. Deve ser data passada — futuro não é suportado pelo BCB." }
      ],
      headers: { "X-Cache": "HIT", "X-Source": "BrasilAPI-PTAX", "ETag": "\"ptax-USD-2024-05-10\"" },
      response: {
        moedaOriginal: "USD",
        moedaDestino: "BRL",
        valorCompra: 5.1234,
        valorVenda: 5.1240,
        variacao: null,
        dataHoraAtualizacao: "2024-05-10T13:11:01"
      }
    },
    {
      title: "Boletos (Parser)",
      method: "GET",
      path: "/api/v1/financeiro/boletos/parse",
      strategy: "In-Memory Parser",
      cache: "None",
      providers: ["Deterministic Algorithm"],
      description: "Validação de linha digitável FEBRABAN. Identifica banco, valor e vencimento instantaneamente.",
      params: [
        { name: "linha", type: "string", description: "Linha digitável ou código de barras." }
      ],
      headers: { "Content-Type": "application/json" },
      response: {
        banco: "237",
        valor: 260.35,
        vencimento: "2024-05-10",
        tipo: "BANCARIO"
      }
    },
    {
      title: "CVM - Corretoras",
      method: "GET",
      path: "/v1/financeiro/cvm/corretoras",
      strategy: "Cascata Hierárquica (CVM → BrasilAPI)",
      cache: "Soft: 7d / Hard: 30d",
      providers: ["CVM (Oficial)", "BrasilAPI"],
      description: "Listagem de corretoras autorizadas. BrasilAPI provê fallback granular tanto para listagem total quanto para busca por CNPJ.",
      params: [],
      headers: { "X-Cache": "HIT", "X-Snapshot-Date": "2026-05-01" },
      response: [
        {
          cnpj: "76621457000185",
          nome_social: "XP INVESTIMENTOS CCTVM S.A.",
          nome_comercial: "XP INVESTIMENTOS",
          status: "EM FUNCIONAMENTO NORMAL",
          email: "exemplo@xp.com.br",
          telefone: "1199999999",
          cep: "04583110",
          uf: "SP",
          municipio: "SAO PAULO",
          codigo_cvm: "00308"
        }
      ]
    },
    {
      title: "CVM - Corretoras (Lookup)",
      method: "GET",
      path: "/v1/financeiro/cvm/corretoras/{cnpj}",
      strategy: "O(1) Memory Lookup",
      cache: "Soft: 7d / Hard: 30d",
      providers: ["CVM (Dump Intermediários)"],
      description: "Busca detalhada de uma corretora por CNPJ. Resposta instantânea via lookup em mapa pré-carregado.",
      params: [
        { name: "cnpj", type: "string", description: "CNPJ da corretora (com ou sem máscara)." }
      ],
      headers: { "X-Cache": "HIT" },
      response: {
        cnpj: "76621457000185",
        nome_social: "XP INVESTIMENTOS CCTVM S.A.",
        nome_comercial: "XP INVESTIMENTOS",
        status: "EM FUNCIONAMENTO NORMAL",
        codigo_cvm: "00308"
      }
    },
    {
      title: "CVM - Fundos",
      method: "GET",
      path: "/v1/financeiro/cvm/fundos",
      strategy: "Cascata Hierárquica (CVM → BrasilAPI)",
      cache: "Soft: 7d / Hard: 30d",
      providers: ["CVM (Oficial)", "BrasilAPI"],
      description: "Cadastro de fundos CVM. Paginação robusta em memória no Tier 1; Fallback para API paginada da BrasilAPI no Tier 2.",
      params: [
        { name: "page", type: "number", description: "Página (1-based)." },
        { name: "size", type: "number", description: "Tamanho (máx 200)." }
      ],
      headers: { "X-Cache": "HIT" },
      response: {
        totalRecords: 29850,
        page: 1,
        size: 10,
        data: [
          {
            cnpj: "00000000000000",
            denominacao_social: "FUNDO DE INVESTIMENTO EXEMPLO",
            tipo_fundo: "FI",
            situacao: "EM FUNCIONAMENTO NORMAL"
          }
        ]
      }
    },
    {
      title: "CVM - Fundos (Detalhe)",
      method: "GET",
      path: "/v1/financeiro/cvm/fundos/{cnpj}",
      strategy: "O(1) Memory Lookup",
      cache: "Soft: 7d / Hard: 30d",
      providers: ["CVM (Dump FI)"],
      description: "Dossiê completo de um fundo com ~40 campos oficiais da CVM (gestão, custódia, taxas, patrimônio).",
      params: [
        { name: "cnpj", type: "string", description: "CNPJ do fundo." }
      ],
      headers: { "X-Cache": "HIT" },
      response: {
        cnpj: "00000000000000",
        denominacao_social: "FUNDO DE INVESTIMENTO EXEMPLO",
        tipo_fundo: "FI",
        classe: "Fundo de Ações",
        patrimonio_liquido: "150000000.00",
        administrador: "BANCO EXEMPLO S.A."
      }
    },
    {
      title: "B3 - Tickers (Ações)",
      method: "GET",
      path: "/v1/financeiro/b3/acoes",
      strategy: "Cascata Hierárquica (B3 → BrasilAPI)",
      cache: "Soft: 7d / Hard: 30d",
      providers: ["B3 (Oficial)", "BrasilAPI"],
      description: "Listagem completa de ações. BrasilAPI entra como redundância caso o sistema oficial de listados da B3 fique instável.",
      params: [],
      headers: { "X-Cache": "HIT", "X-Latency": "<5ms" },
      response: [
        {
          code_CVM: "01023",
          issuing_company: "PETR",
          company_name: "PETROLEO BRASILEIRO S.A. PETROBRAS",
          trading_name: "PETROBRAS",
          cnpj: "33000167000101",
          status: "LISTED",
          type: "ACOES"
        }
      ]
    },
    {
      title: "B3 - Tickers (Fundos)",
      method: "GET",
      path: "/v1/financeiro/b3/fundos/{tipo}",
      strategy: "Cascata Hierárquica (B3 → BrasilAPI)",
      cache: "Soft: 7d / Hard: 30d",
      providers: ["B3 (Oficial)", "BrasilAPI"],
      description: "Listagem de fundos B3 (FII, FIA, etc). Fallback automático para BrasilAPI em caso de falha na agregação paralela.",
      params: [
        { name: "tipo", type: "string", description: "FII, FIAGRO-FII, FIA, etc." }
      ],
      headers: { "X-Cache": "HIT" },
      response: [
        {
          id: 12345,
          type_name: "Fundo de Investimento Imobiliário",
          acronym: "MXRF11",
          fund_name: "MAXI RENDA FII",
          trading_name: "MAXI RENDA"
        }
      ]
    }
  ],
  veicular: [
    {
      title: "Placa (Identificação)",
      method: "GET",
      path: "/api/v1/placa/{placa}",
      strategy: "Sequential Fallback",
      cache: "Hard: 365d",
      requires: { env: "GATEWAY_PLACA_KEPLACA_TOKEN", label: "Fallback Token Opcional" },
      providers: ["WDApi", "Keplaca"],
      description: "Identificação de veículo por placa. Mascara chassi automaticamente para conformidade LGPD. O token Keplaca é usado como redundância de alta disponibilidade.",
      params: [
        { name: "placa", type: "string", description: "Placa Antiga ou Mercosul." }
      ],
      headers: { "X-Privacy": "Masked" },
      response: {
        placa: "ABC1D23",
        marca: "VOLKSWAGEN",
        modelo: "GOL 1.0 FLEX",
        anoModelo: 2011,
        chassi: "***3456",
        uf: "SP"
      }
    },
    {
      title: "FIPE - Preço Médio",
      method: "GET",
      path: "/api/v1/fipe/preco/{codigo}/{ano}",
      strategy: "Cascata (FIPE-Oficial → BrasilAPI → Parallelum)",
      cache: "Hard: 15d",
      requires: { env: "GATEWAY_FLARESOLVERR_URL", label: "Sidecar Required" },
      providers: ["FIPE (Oficial)", "BrasilAPI", "Parallelum"],
      description: "Preço médio FIPE para um veículo e ano específico. Implementa cascata tripla: consulta direta no site oficial via sidecar (FlareSolverr), fallback para BrasilAPI e redundância final na Parallelum.",
      params: [
        { name: "codigo", type: "string", description: "Código FIPE (000000-0)." },
        { name: "ano", type: "string", description: "Ano modelo ou '32000' (Zero KM)." }
      ],
      headers: { "X-Cache": "HIT" },
      response: {
        valor: "R$ 45.900,00",
        marca: "Fiat",
        modelo: "Palio 1.0",
        combustivel: "Gasolina"
      }
    },
    {
      title: "FIPE - Marcas",
      method: "GET",
      path: "/api/v1/fipe/marcas/{tipo}",
      strategy: "Sequential Fallback",
      cache: "Hard: 15d",
      providers: ["FIPE (Oficial)", "BrasilAPI"],
      description: "Lista montadoras por tipo (carros, motos, caminhoes). Permite filtrar por tabelaReferencia para histórico.",
      params: [
        { name: "tipo", type: "string", description: "carros, motos ou caminhoes." },
        { name: "tabelaReferencia", type: "number", description: "Opcional." }
      ],
      headers: { "X-Source": "Fipe-Oficial" },
      response: [
        {
          nome: "VW - VolksWagen",
          valor: "59"
        }
      ]
    },
    {
      title: "FIPE - Veículos",
      method: "GET",
      path: "/api/v1/fipe/veiculos/{tipo}/{codigoMarca}",
      strategy: "Sequential Fallback",
      cache: "Hard: 15d",
      providers: ["FIPE (Oficial)", "BrasilAPI"],
      description: "Lista modelos de uma marca específica. O campo {valor} (ID interno) é omitido no fallback BrasilAPI.",
      params: [
        { name: "tipo", type: "string", description: "Tipo de veículo." },
        { name: "codigoMarca", type: "string", description: "ID da marca (ex: 59)." }
      ],
      headers: { "X-Source": "Fipe-Oficial" },
      response: [
        {
          modelo: "Gol 1.0 Total Flex 4p",
          valor: "8888"
        }
      ]
    },
    {
      title: "FIPE - Tabelas",
      method: "GET",
      path: "/api/v1/fipe/tabelas",
      strategy: "Sequential Fallback",
      cache: "Hard: 30d",
      providers: ["FIPE (Oficial)", "BrasilAPI"],
      description: "Lista todas as tabelas de referência publicadas pela FIPE (mensal), mais recente primeiro.",
      params: [],
      headers: { "X-Cache": "HIT" },
      response: [
        {
          codigo: 333,
          mes: "maio/2026"
        }
      ]
    },
    {
      title: "Avaliação (Market Score)",
      method: "GET",
      path: "/api/v1/avaliacao/placa/{placa}",
      strategy: "Parallel Scrapers + Composite",
      cache: "Hard: 24h",
      providers: ["WDApi", "OLX", "MobiAuto"],
      description: "Dossiê completo: Placa + FIPE + Preços Reais de Mercado (Scraping paralelo).",
      params: [
        { name: "placa", type: "string", description: "Placa do veículo." },
        { name: "codigoFipe", type: "string", description: "Opcional para score preciso." }
      ],
      headers: { "X-Scraper-Status": "Degraded" },
      response: {
        dadosVeiculo: { placa: "ABC1234", modelo: "GOL" },
        fipe: { valor: 25000 },
        mercado: { media: 24800, score: 98 },
        alertas: ["Abaixo da FIPE"]
      }
    }
  ],
  fiscal: [
    {
      title: "NCM (Mercosul)",
      method: "GET",
      path: "/api/v1/ncm/{codigo}",
      strategy: "Sequential Fallback",
      cache: "Hard: 30d",
      providers: ["BrasilAPI", "Siscomex"],
      description: "Classificação NCM (Mercosul). Suporta busca por código ou descrição.",
      params: [
        { name: "codigo", type: "string", description: "8 dígitos." }
      ],
      headers: { "X-Source": "Siscomex" },
      response: {
        codigo: "84713012",
        descricao: "Laptops/Notebooks",
        unidade: "UN"
      }
    },
    {
      title: "CFOP (Operações)",
      method: "GET",
      path: "/api/v1/cfop/{codigo}",
      strategy: "In-Memory Repository",
      cache: "None",
      providers: ["Convênio SINIEF"],
      description: "Código Fiscal de Operações e Prestações.",
      params: [
        { name: "codigo", type: "string", description: "4 dígitos." }
      ],
      headers: { "X-Latency": "<1ms" },
      response: {
        codigo: "5102",
        descricao: "Venda de mercadoria adquirida ou recebida de terceiros"
      }
    }
  ],
  juridico: [
    {
      title: "Sanções (CEIS/CGU)",
      method: "GET",
      path: "/api/v1/juridico/sancoes/{cnpj}",
      strategy: "Direct (API Key required)",
      cache: "Hard: 7d",
      requires: { env: "GATEWAY_JURIDICO_SANCOES_CGU_API_KEY", label: "CGU Key Required" },
      providers: ["CGU Transparência"],
      description: "Consulta ao CEIS (Empresas Inidôneas). Requer chave de API da CGU obtida no Portal da Transparência.",
      params: [
        { name: "cnpj", type: "string", description: "CNPJ 14 dígitos." }
      ],
      headers: { "X-Auth": "CGU-Key" },
      response: [{
        orgaoSancionador: "MINISTERIO DA SAUDE",
        tipoSancao: "Inidoneidade",
        dataPublicacao: "2024-01-10"
      }]
    },
    {
      title: "CND (Certidões)",
      method: "GET",
      path: "/api/v1/juridico/cnd/{cnpj}",
      strategy: "Python Sidecar Scraping",
      cache: "None",
      requires: { env: "GATEWAY_SISAB_SIDECAR_URL", label: "Sidecar Required" },
      providers: ["RFB", "FGTS", "TST"],
      description: "Emissão de Certidões Negativas em tempo real via sidecar com Selenium. O sidecar deve estar rodando para orquestrar o scraping.",
      params: [
        { name: "cnpj", type: "string", description: "CNPJ titular." },
        { name: "tipo", type: "string", description: "RFB, FGTS ou TST." }
      ],
      headers: { "X-Sidecar-Latency": "12s" },
      response: {
        tipo: "RFB",
        situacao: "NEGATIVA",
        codigoControle: "ABC1.2345.XYZ",
        emissao: "2024-05-10T14:00:00Z"
      }
    }
  ],
  saude: [
    {
      title: "Auditoria APS",
      method: "GET",
      path: "/api/v1/saude/auditoria/inadimplencia",
      strategy: "Cross-Domain Pipeline",
      cache: "Hard: 15d",
      requires: { env: "GATEWAY_SISAB_SIDECAR_URL", label: "Sidecar Required" },
      providers: ["e-Gestor", "CNES", "SISAB"],
      description: "Identifica profissionais que causaram suspensão de repasse financeiro APS. Depende da automação do SISAB-Sidecar.",
      params: [
        { name: "ibge", type: "string", description: "Município." },
        { name: "cnes", type: "string", description: "Estabelecimento." },
        { name: "competencia", type: "string", description: "yyyy-MM." }
      ],
      headers: { "X-Audit-Score": "100" },
      response: [{
        ine: "000123456",
        nomeEquipe: "ESF CENTRO",
        profissionaisInadimplentes: ["JOAO DA SILVA - MEDICO"]
      }]
    },
    {
      title: "TUSS — Detalhe por Código (ANS)",
      method: "GET",
      path: "/api/v1/saude/tuss/{codigo}",
      strategy: "Cascata Hierárquica (BrasilAPI → Snapshot Local)",
      cache: "Hard: 7d (tuss/detail)",
      providers: ["BrasilAPI", "Snapshot Local (~24k códigos)"],
      badges: [
        { label: "Fonte Oficial ANS", tone: "official" }
      ],
      description: "Consulta direta de um código TUSS (Terminologia Unificada da Saúde Suplementar) — usado em faturamento, autorização de procedimentos e troca HL7-XML entre operadoras/prestadores. Engine de Resiliência: Tier 1 chama o proxy BrasilAPI (que consolida a fonte ANS internamente). Tier 2 cai para um snapshot in-memory empacotado no JAR (data/tuss_terms.json, ~24k entradas) — acionado automaticamente se o BrasilAPI estiver com Circuit Breaker aberto. Resultado: o endpoint nunca devolve 503 enquanto o snapshot estiver embarcado.",
      params: [
        { name: "codigo", type: "string", description: "Código TUSS (6 a 10 dígitos numéricos, sem separadores)." }
      ],
      headers: { "X-Cache": "HIT", "X-Source": "BrasilAPI-TUSS", "ETag": "\"tuss-10101012\"" },
      response: {
        tuss: "10101012",
        nome: "Consulta em consultório (no horário normal ou preestabelecido)"
      }
    },
    {
      title: "TUSS — Autocomplete (Typeahead Hospitalar)",
      method: "GET",
      path: "/api/v1/saude/tuss/autocomplete",
      strategy: "Cascata Hierárquica + Cache-Control de Borda",
      cache: "Sem Redis (rota sub-ms) — Cache-Control: public, max-age=300, stale-while-revalidate=60",
      providers: ["BrasilAPI (/api/tuss/v1/autocomplete)", "Snapshot Local (early-exit)"],
      badges: [
        { label: "Fonte Oficial ANS", tone: "official" },
        { label: "Otimizado para Typeahead", tone: "info" }
      ],
      description: "Endpoint dedicado para typeahead em UIs de prontuário eletrônico e faturamento hospitalar — o campo 'busque o procedimento' é digitado letra a letra e gera N requests por busca. Diferente de /api/v1/saude/tuss (que devolve a página completa com envelope total/limit/offset), aqui o payload é um ARRAY PLANO [{tuss, nome}, ...] com no máximo 20 entradas, otimizado para sub-50ms ponta-a-ponta no caminho feliz. Engine de Resiliência: Tier 1 — BrasilAPI /api/tuss/v1/autocomplete (com match='prefix' e sort='tuss asc' forçados upstream). Tier 2 — snapshot local in-memory (~24k entradas) com predicado idêntico replicado em Java + EARLY-EXIT ao atingir o limit, evita varrer toda a base. Combinação de filtros: q, name e tuss são todos AND. O q aceita múltiplos tokens separados por espaço — cada token é roteado individualmente (dígitos viram prefixo de código, texto vira contains no nome normalizado sem acentuação). Útil para 'consulta hospitalar' → casa entradas com AMBAS as palavras. CACHE DE BORDA (não Redis): a resposta sai com Cache-Control: public, max-age=300, stale-while-revalidate=60 — o browser/CDN absorve keystrokes repetidos (usuário apaga 'cons' e digita de novo = zero hit na origem) sem o custo de um round-trip Redis num caminho que já é sub-milissegundo. DEGRADAÇÃO GRACIOSA: se a BrasilAPI cair, o snapshot local responde direto do heap sem 503.",
      params: [
        { name: "q", type: "string", description: "Query livre. Pode conter texto e/ou dígitos misturados; cada token é AND (ex.: 'consulta 1010' → nome contém 'consulta' E código começa com '1010')." },
        { name: "name", type: "string", description: "Filtro adicional só por nome (substring case-insensitive, sem acentuação)." },
        { name: "tuss", type: "string", description: "Filtro adicional só por prefixo numérico de código (até 10 dígitos)." },
        { name: "limit", type: "number", description: "Tamanho máximo da página (1 a 20). Default 10." }
      ],
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=300, stale-while-revalidate=60",
        "X-Source": "BrasilAPI-TUSS"
      },
      response: [
        { tuss: "10101012", nome: "Consulta em consultório (no horário normal ou preestabelecido)" },
        { tuss: "10101020", nome: "Consulta em domicílio" },
        { tuss: "10101039", nome: "Consulta em pronto socorro" },
        { tuss: "10102019", nome: "Visita hospitalar (paciente internado)" }
      ]
    },
    {
      title: "TUSS — Busca / Listagem (ANS)",
      method: "GET",
      path: "/api/v1/saude/tuss",
      strategy: "Cascata Hierárquica (BrasilAPI → Snapshot Local)",
      cache: "Hard: 7d (tuss/search)",
      providers: ["BrasilAPI", "Snapshot Local (~24k códigos)"],
      badges: [
        { label: "Fonte Oficial ANS", tone: "official" }
      ],
      description: "Busca/listagem paginada do dicionário TUSS — combine os parâmetros name (substring case-insensitive, normaliza acentuação) e tuss (prefixo numérico). Sem filtros, devolve a primeira página do dicionário inteiro. Engine de Resiliência: Tier 1 propaga limit/offset diretamente para a BrasilAPI; Tier 2 (snapshot local) aplica os mesmos filtros sobre o índice in-memory e pagina em Java. O campo 'fonte' na resposta identifica de qual tier veio o resultado — útil para o administrador self-host monitorar se o fallback foi acionado.",
      params: [
        { name: "name", type: "string", description: "Substring do nome do procedimento (case-insensitive)." },
        { name: "tuss", type: "string", description: "Prefixo do código TUSS (filtra por família)." },
        { name: "limit", type: "number", description: "Tamanho da página, 1 a 500 (omitir = página inteira)." },
        { name: "offset", type: "number", description: "Deslocamento (default 0)." }
      ],
      headers: { "X-Cache": "REVALIDATED", "X-Source": "Local-Snapshot", "ETag": "\"tuss-search-consulta-50-0\"" },
      response: {
        total: 132,
        limit: 3,
        offset: 0,
        fonte: "BrasilAPI-TUSS",
        items: [
          { tuss: "10101012", nome: "Consulta em consultório (no horário normal ou preestabelecido)" },
          { tuss: "10101020", nome: "Consulta em domicílio" },
          { tuss: "10101039", nome: "Consulta em pronto socorro" }
        ]
      }
    }
  ],
  insights: [
    {
      title: "Health Score B2B (Dossiê de Onboarding por CNPJ)",
      method: "GET",
      path: "/api/v1/insights/health-score/{cnpj}",
      strategy: "Orquestrador (CNPJ sequencial → CNAE + Heurística paralelos)",
      cache: "Sem cache no orquestrador (caches herdados dos serviços internos)",
      providers: ["BrasilAPI CNPJ", "ReceitaWS", "MinhaReceita", "IBGE CONCLA (CNAE)", "Snapshot Local CNAE"],
      description: "Dossiê agregador para onboarding B2B (clínicas no ERP CerneBR). A partir de UM CNPJ, devolve em uma só resposta: (1) cadastro Receita Federal — razão social, situação, endereço; (2) descrição oficial CONCLA do CNAE principal; (3) sinal HEURÍSTICO de pertencimento ao setor saúde, derivado da divisão CNAE (2 primeiros dígitos). Pipeline: Etapa A — CnpjService.findByCnpj em cascata BrasilAPI → ReceitaWS → MinhaReceita; o cnaePrincipal retornado vira insumo. Etapa B (CnaeService — IBGE → snapshot local) e Etapa C (classificador heurístico de setor) rodam em paralelo via Virtual Threads (Java 21) — economia pura de latência agregada. Heurística do setor saúde: divisões 86/87/88 da CONCLA (Seção Q) marcam setorSaude=true e devolvem orientação textual para o ERP consultar CNES por estabelecimento+IBGE no próximo passo (o gateway NÃO faz lookup CNES por CNPJ — o DATASUS não indexa assim). Resiliência: Etapa A em 503 → endpoint devolve 503; Etapa B em 503 → ramoAtividade vem com descricao='Descrição indisponível…' e a resposta segue 200 (degradação graciosa).",
      params: [
        { name: "cnpj", type: "string", description: "CNPJ com 14 dígitos numéricos, sem pontuação (regex \\d{14})." }
      ],
      headers: { "Content-Type": "application/json", "X-Cache": "MISS", "X-Pipeline": "cnpj→(cnae‖setor)" },
      response: {
        empresa: {
          cnpj: "12345678000199",
          razaoSocial: "HOSPITAL SANTA CASA DE MISERICÓRDIA LTDA",
          nomeFantasia: "SANTA CASA",
          situacao: "ATIVA",
          cep: "01310100",
          uf: "SP",
          municipio: "São Paulo"
        },
        ramoAtividade: {
          codigo: "8610101",
          descricao: "Atividades de atendimento hospitalar, exceto pronto-socorro e unidades para atendimento a urgências"
        },
        registroSaude: {
          setorSaude: true,
          categoria: "Atividades de atenção à saúde humana",
          observacao: "Estabelecimento provável da rede de saúde — consultar /api/v1/saude/cnes/{cnesBase}/profissionais?ibge={ibge} quando o código CNES do estabelecimento estiver disponível."
        }
      }
    }
  ],
  operacional: [
    {
      title: "Feriados (Nac/Est)",
      method: "GET",
      path: "/api/v1/calendario/feriados/{ano}",
      strategy: "Sequential Fallback",
      cache: "Hard: 365d",
      providers: ["BrasilAPI", "Nager.Date", "In-Memory Meeus"],
      description: "Lista de feriados nacionais e estaduais brasileiros (incluindo datas móveis).",
      params: [
        { name: "ano", type: "string", description: "Ano 4 dígitos." },
        { name: "siglaUf", type: "string", description: "Sigla da UF (opcional)." }
      ],
      headers: { "X-Cache": "HIT" },
      response: [{
        date: "2025-12-25",
        name: "Natal",
        type: "National"
      }]
    },
    {
      title: "Rastreio (Correios)",
      method: "GET",
      path: "/api/v1/rastreio/{codigo}",
      strategy: "Sequential Fallback",
      cache: "Hard: 1h",
      providers: ["Link&Track", "BrasilAPI", "Correios"],
      description: "Rastreamento unificado de encomendas Correios com histórico completo.",
      params: [
        { name: "codigo", type: "string", description: "Ex: LB123456789BR." }
      ],
      headers: { "X-Cache": "MISS" },
      response: {
        codigo: "LB123456789BR",
        eventos: [{
          data: "2024-05-10T10:00:00",
          local: "CTE SAO PAULO",
          status: "Objeto postado"
        }],
        isEntregue: false
      }
    },
    {
      title: "CPTEC — Cidades (Lookup)",
      method: "GET",
      path: "/api/v1/operacional/cptec/cidade/{nome}",
      strategy: "Hedged Request",
      cache: "Hard: 1h (cptec/cidade)",
      providers: ["CPTEC/INPE (Oficial XML)", "BrasilAPI"],
      badges: [
        { label: "Fonte Oficial CPTEC/INPE", tone: "official" }
      ],
      description: "Busca cidades no banco do CPTEC pelo nome — devolve o id numérico exigido pelas rotas de previsão e ondas. Engine de Resiliência: hedge paralelo entre CPTEC/INPE direto (XML legado em HTTP) e BrasilAPI (proxy do mesmo XML, com Cloudflare na borda). O HedgedExecutor cancela o perdedor para preservar quota; se ambos falharem, retorna 503 RFC 7807. Cache TTL 1h cobre rajadas de dashboards agro/logístico sem servir nada estranho.",
      params: [
        { name: "nome", type: "string", description: "Nome ou trecho da cidade (mínimo 2 caracteres)." }
      ],
      headers: { "X-Cache": "HIT", "X-Hedged-Winner": "CPTEC-INPE", "ETag": "\"cptec-cidade-sao-paulo\"" },
      response: [
        { nome: "São Paulo", estado: "SP", regiao: "Sudeste", id: 244 },
        { nome: "São Paulo", estado: "RS", regiao: "Sul", id: 4914 }
      ]
    },
    {
      title: "CPTEC — Condições METAR de todas as Capitais",
      method: "GET",
      path: "/api/v1/operacional/cptec/clima/capital",
      strategy: "Hedged Request",
      cache: "Hard: 1h (cptec/capitais)",
      providers: ["CPTEC/INPE (Oficial XML)", "BrasilAPI"],
      badges: [
        { label: "Fonte Oficial CPTEC/INPE", tone: "official" }
      ],
      description: "Snapshot METAR atual das 27 capitais brasileiras — temperatura, pressão, vento e condição traduzida (sigla CPTEC + descrição). Engine de Resiliência: hedge paralelo entre o XML legado do INPE (http://servicos.cptec.inpe.br/XML/capitais/condicoesAtuais.xml) e a BrasilAPI; o vencedor é canalizado para o cliente, o perdedor é cancelado.",
      params: [],
      headers: { "X-Cache": "HIT", "X-Hedged-Winner": "BrasilAPI-CPTEC", "ETag": "\"cptec-capitais-2026-05-10T13\"" },
      response: [
        {
          codigoIcao: "SBSP",
          atualizadoEm: "2026-05-10T13:00",
          pressaoAtmosferica: "1014",
          vento: "12",
          direcaoVento: "180",
          umidade: "65",
          condicao: "ec",
          condicaoDesc: "Encoberto com Chuvas Isoladas",
          temp: "22"
        },
        {
          codigoIcao: "SBBR",
          atualizadoEm: "2026-05-10T13:00",
          pressaoAtmosferica: "1015",
          vento: "8",
          direcaoVento: "90",
          umidade: "45",
          condicao: "ps",
          condicaoDesc: "Predomínio de Sol",
          temp: "27"
        }
      ]
    },
    {
      title: "CPTEC — Condições METAR por Aeroporto (ICAO)",
      method: "GET",
      path: "/api/v1/operacional/cptec/clima/aeroporto/{icao}",
      strategy: "Hedged Request",
      cache: "Hard: 1h (cptec/aeroporto)",
      providers: ["CPTEC/INPE (Oficial XML)", "BrasilAPI"],
      badges: [
        { label: "Fonte Oficial CPTEC/INPE", tone: "official" }
      ],
      description: "Condições METAR atuais para um aeroporto específico via código ICAO de 4 letras. Útil para janelas de pouso/decolagem, planejamento de rota de carga aérea e operações 24h. Engine de Resiliência: hedge paralelo entre /estacao/{icao}/condicoesAtuais.xml (INPE) e /api/cptec/v1/clima/aeroporto/{icao} (BrasilAPI). O cliente recebe a primeira resposta válida; cache absorve consultas repetidas durante a mesma janela meteorológica.",
      params: [
        { name: "icao", type: "string", description: "Código ICAO de 4 letras (ex: SBGR para Guarulhos)." }
      ],
      headers: { "X-Cache": "MISS", "X-Hedged-Winner": "CPTEC-INPE" },
      response: {
        codigoIcao: "SBGR",
        atualizadoEm: "2026-05-10T13:00",
        pressaoAtmosferica: "1014",
        vento: "10",
        direcaoVento: "170",
        umidade: "60",
        condicao: "pn",
        condicaoDesc: "Parcialmente Nublado",
        temp: "23"
      }
    },
    {
      title: "CPTEC — Previsão Climática (até 6 dias)",
      method: "GET",
      path: "/api/v1/operacional/cptec/clima/previsao/{cityCode}",
      strategy: "Hedged Request",
      cache: "Hard: 1h (cptec/previsao)",
      providers: ["CPTEC/INPE (Oficial XML)", "BrasilAPI"],
      badges: [
        { label: "Fonte Oficial CPTEC/INPE", tone: "official" }
      ],
      description: "Previsão climática multi-dias para uma cidade brasileira — temperatura mínima/máxima, condição traduzida e índice UV. Use ?dias=N (1–6) para reduzir a janela. Engine de Resiliência: hedge paralelo INPE+BrasilAPI; o INPE serve XML legado (HTTP, pode picar sob carga matinal de briefings agro), a BrasilAPI tem latência mais alta mas estabilidade maior (Cloudflare na borda). Hedge garante a menor latência dos dois caminhos saudáveis.",
      params: [
        { name: "cityCode", type: "number", description: "Código numérico da cidade (use /cptec/cidade/{nome} para descobrir)." },
        { name: "dias", type: "number", description: "Janela 1–6 dias (default 3). Acima de 6 é silenciosamente truncado pelo upstream." }
      ],
      headers: { "X-Cache": "HIT", "X-Hedged-Winner": "BrasilAPI-CPTEC", "ETag": "\"cptec-prev-244-3\"" },
      response: {
        cidade: "São Paulo",
        estado: "SP",
        atualizadoEm: "10/05/2026 13:00",
        clima: [
          { data: "2026-05-11", condicao: "pn", condicaoDesc: "Parcialmente Nublado", min: 14, max: 22, indiceUv: 8 },
          { data: "2026-05-12", condicao: "ci", condicaoDesc: "Chuvas Isoladas", min: 15, max: 20, indiceUv: 6 },
          { data: "2026-05-13", condicao: "ps", condicaoDesc: "Predomínio de Sol", min: 13, max: 24, indiceUv: 9 }
        ]
      }
    },
    {
      title: "CPTEC — Previsão Semanal por Coordenadas (lat/long)",
      method: "GET",
      path: "/api/v1/operacional/cptec/clima/previsao/semana/{lat}/{lon}",
      strategy: "Hedged Request (Coordenadas → cidade mais próxima)",
      cache: "Hard: 1h (cptec, key arredondada 4 casas decimais ≈ 11m)",
      providers: ["CPTEC/INPE (Oficial XML)", "BrasilAPI"],
      badges: [
        { label: "Fonte Oficial CPTEC/INPE", tone: "official" }
      ],
      description: "Previsão semanal (até 6 dias) a partir de coordenadas geográficas WGS84 — dispensa o lookup prévio de cityCode. Caso de uso típico: frotas com telemetria GPS, drones agro, fazendas com coordenadas fixas, ERPs de logística que cruzam lat/long de hubs/entregas. O CPTEC resolve internamente a estação meteorológica mais próxima do ponto e devolve a previsão dessa cidade. Engine de Resiliência: hedge paralelo entre INPE (/cidade/7dias/{lat}/{long}/previsaoLatLon.xml, XML legado em HTTP) e BrasilAPI (proxy do mesmo XML, com Cloudflare). HedgedExecutor cancela o perdedor para preservar quota; ambos fora → 503. Cache-key arredondada a 4 casas decimais (~11 metros) colapsa o jitter natural de GPS — dois pings do mesmo veículo em pontos vizinhos compartilham o registro Redis. Pontos fora do território brasileiro (mar aberto, países vizinhos) retornam 503 com 'cidade não localizada'.",
      params: [
        { name: "lat", type: "number", description: "Latitude em graus decimais WGS84 (Brasil aproximadamente -33 a 5)." },
        { name: "lon", type: "number", description: "Longitude em graus decimais WGS84 (Brasil aproximadamente -75 a -34)." },
        { name: "dias", type: "number", description: "Janela 1–6 dias (default 6)." }
      ],
      headers: { "X-Cache": "HIT", "X-Hedged-Winner": "CPTEC-INPE", "ETag": "\"cptec-prev-semana--23.5505--46.6333\"" },
      response: {
        cidade: "São Paulo",
        estado: "SP",
        atualizadoEm: "10/05/2026 13:00",
        clima: [
          { data: "2026-05-11", condicao: "pn", condicaoDesc: "Parcialmente Nublado", min: 14, max: 22, indiceUv: 8 },
          { data: "2026-05-12", condicao: "ci", condicaoDesc: "Chuvas Isoladas", min: 15, max: 20, indiceUv: 6 },
          { data: "2026-05-13", condicao: "ps", condicaoDesc: "Predomínio de Sol", min: 13, max: 24, indiceUv: 9 },
          { data: "2026-05-14", condicao: "pn", condicaoDesc: "Parcialmente Nublado", min: 14, max: 23, indiceUv: 7 },
          { data: "2026-05-15", condicao: "ec", condicaoDesc: "Encoberto com Chuvas Isoladas", min: 13, max: 19, indiceUv: 5 },
          { data: "2026-05-16", condicao: "c",  condicaoDesc: "Chuva", min: 12, max: 17, indiceUv: 4 }
        ]
      }
    },
    {
      title: "CPTEC — Ondas e Vento Marítimo",
      method: "GET",
      path: "/api/v1/operacional/cptec/ondas/{cityCode}",
      strategy: "Hedged Request",
      cache: "Hard: 1h (cptec/ondas)",
      providers: ["CPTEC/INPE (Oficial XML)", "BrasilAPI"],
      badges: [
        { label: "Fonte Oficial CPTEC/INPE", tone: "official" }
      ],
      description: "Boletim de ondas e vento marítimo agrupado por dia para cidades litorâneas — alimenta planejamento portuário, descarga de granéis, logística costeira e janelas de cabotagem. Engine de Resiliência: hedge paralelo entre INPE (/cidade/{code}/todos/tempos/ondas.xml) e BrasilAPI (/api/cptec/v1/ondas/{code}/{dias}). O Gateway agrupa medições hora-a-hora em buckets de dia para reduzir payload.",
      params: [
        { name: "cityCode", type: "number", description: "Código numérico da cidade litorânea." },
        { name: "dias", type: "number", description: "Janela 1–6 dias (default 3)." }
      ],
      headers: { "X-Cache": "HIT", "X-Hedged-Winner": "CPTEC-INPE" },
      response: {
        cidade: "Itaqui",
        estado: "MA",
        atualizadoEm: "10/05/2026 13:00",
        ondas: [
          {
            data: "2026-05-11",
            dadosOndas: [
              { hora: "06:00-03", vento: "12", direcaoVento: "NE", direcaoVentoDesc: "Nordeste", alturaOnda: "1.2", direcaoOnda: "S", direcaoOndaDesc: "Sul", agitacao: "Moderado" },
              { hora: "12:00-03", vento: "15", direcaoVento: "E", direcaoVentoDesc: "Leste", alturaOnda: "1.5", direcaoOnda: "SE", direcaoOndaDesc: "Sudeste", agitacao: "Moderado" }
            ]
          }
        ]
      }
    },
    {
      title: "Status Público (Observabilidade Self-Host)",
      method: "GET",
      path: "/api/v1/status",
      strategy: "Agregação de MeterRegistry + CircuitBreakerRegistry",
      cache: "Sem cache de servidor — Cache-Control: no-store (sempre real-time)",
      providers: ["Micrometer", "Resilience4j", "Redis (ping)"],
      badges: [
        { label: "Endpoint Público (sem auth)", tone: "info" },
        { label: "Sem Rate-Limit", tone: "info" }
      ],
      description: "Snapshot consolidado da saúde do gateway e providers upstream — formato amigável para STATUS PAGES públicos (estilo status.cernebr.com) e UPTIME MONITORS externos. Substitui o parsing de /actuator/health (que mistura JVM, Redis e providers num único blob e em produção fica protegido por show-details: when-authorized). Engine de Agregação: ITERA o MeterRegistry filtrando 'gateway.provider.requests' (counter tagueado com domain/provider/outcome) — calcula total de requisições + taxa de sucesso por (domínio, provider). Para latência média, itera 'gateway.provider.latency' (timer com as mesmas tags). Para o estado do Circuit Breaker, consulta o CircuitBreakerRegistry do Resilience4j; o match métrica→CB é fuzzy (normalização lowercase sem hífen, busca por substring) porque os nomes seguem convenções diferentes (provider tag 'bcb-olinda-ptax' ↔ CB name 'cambioBcbOlindaCB'). Critério de Status por PROVIDER: CB OPEN/FORCED_OPEN ou taxa de falha > 50% = indisponivel; CB HALF_OPEN ou taxa entre 5%-50% = degradado; CB CLOSED (ou ausente) e taxa ≤ 5% = operacional; sem requisições históricas = sem_trafego (evita falsa sensação de saúde antes da primeira request). Critério por DOMÍNIO: pior caso entre os providers ativos. PÚBLICO + SEM RATE-LIMIT: o WebMvcConfig exclui deliberadamente /api/v1/status do interceptor de rate-limit (caso o gateway esteja rodando em modo Playground com limite ativo) — durante um incidente, o número de checks externos AUMENTA, então rate-limitar a observabilidade é exatamente o oposto do que se precisa. Cache-Control: no-store impede que CDN/browser congelem um snapshot e mascarem o incidente em curso. Custo: ~50ms (iteração linear sobre meters + ping Redis com timeout curto); monitors 1×/min absorvem isso confortavelmente.",
      params: [],
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
      response: {
        versao: "0.0.1-SNAPSHOT",
        ambiente: "default",
        geradoEm: "2026-05-11T18:30:00Z",
        gateway: {
          status: "degradado",
          uptime: "3d 4h 12m",
          redis: { status: "operacional", latenciaMs: 2 }
        },
        dominios: [
          {
            nome: "cambio",
            status: "degradado",
            requisicoes: 12483,
            taxaSucesso: 0.94,
            providers: [
              { nome: "awesomeapi-cambio", status: "operacional", requisicoes: 4831, taxaSucesso: 0.99, latenciaMediaMs: 412, circuitBreaker: "CLOSED" },
              { nome: "bcb-olinda-ptax", status: "indisponivel", requisicoes: 3812, taxaSucesso: 0.21, latenciaMediaMs: 1217, circuitBreaker: "OPEN" },
              { nome: "brasilapi-ptax", status: "operacional", requisicoes: 3840, taxaSucesso: 0.97, latenciaMediaMs: 638, circuitBreaker: "CLOSED" }
            ]
          },
          {
            nome: "cep",
            status: "operacional",
            requisicoes: 87412,
            taxaSucesso: 0.99,
            providers: [
              { nome: "awesomeapi", status: "operacional", requisicoes: 28140, taxaSucesso: 0.99, latenciaMediaMs: 285, circuitBreaker: "CLOSED" },
              { nome: "brasilapi", status: "operacional", requisicoes: 30482, taxaSucesso: 0.99, latenciaMediaMs: 312, circuitBreaker: "CLOSED" },
              { nome: "viacep", status: "operacional", requisicoes: 28790, taxaSucesso: 1.00, latenciaMediaMs: 198, circuitBreaker: "CLOSED" }
            ]
          },
          {
            nome: "cptec",
            status: "sem_trafego",
            requisicoes: 0,
            taxaSucesso: null,
            providers: [
              { nome: "brasilapi-cptec", status: "sem_trafego", requisicoes: 0, taxaSucesso: null, latenciaMediaMs: null, circuitBreaker: "CLOSED" },
              { nome: "cptec-inpe", status: "sem_trafego", requisicoes: 0, taxaSucesso: null, latenciaMediaMs: null, circuitBreaker: "CLOSED" }
            ]
          }
        ]
      }
    },
    {
      title: "Registro.br — Disponibilidade de Domínio (WHOIS)",
      method: "GET",
      path: "/api/v1/operacional/registrobr/{dominio}",
      strategy: "Hedged Request",
      cache: "Hard: 10min (registroBr)",
      providers: ["Registro.br (NIC.br Oficial)", "BrasilAPI"],
      badges: [
        { label: "Fonte Oficial NIC.br", tone: "official" }
      ],
      description: "Consulta WHOIS de disponibilidade de domínios .br (todos os TLDs publicados pelo NIC.br: .com.br, .net.br, .gov.br, etc.). Resposta canônica: AVAILABLE, UNAVAILABLE, EXPIRED, WAITING + lista de sugestões de TLDs alternativos. Engine de Resiliência: hedge paralelo entre o endpoint ajax/avail do registro.br e o proxy BrasilAPI; ambos consomem o mesmo back-end NIC.br, então o hedge cobre instabilidades de borda (Cloudflare/Fastly) sem deriva semântica. Cache curto (10min) porque domínio é recurso que pode ser registrado em segundos — TTL longo arrisca mascarar movimentações reais.",
      params: [
        { name: "dominio", type: "string", description: "Domínio .br canônico com TLD (ex: google.com.br)." }
      ],
      headers: { "X-Cache": "MISS", "X-Hedged-Winner": "Registro.br", "ETag": "\"regbr-google.com.br\"" },
      response: {
        dominio: "google.com.br",
        status: "UNAVAILABLE",
        disponivel: false,
        motivo: "REGISTERED",
        statusPublicacao: "PUBLISHED",
        sugestoes: ["google.net.br", "google.app.br"],
        provedor: "Registro.br"
      }
    }
  ],
  licitacoes: [
    {
      title: "Licitações Ativas (Agregação Unificada)",
      method: "GET",
      path: "/v1/licitacoes/ativas",
      strategy: "Cascata Sequencial + RAC + Normalização de DTO",
      cache: "Soft: 30m / Hard: 12h (licitacoesAtivas)",
      providers: ["ComprasNet / PNCP (Oficial)", "Licitanet", "BNC", "BLL"],
      badges: [
        { label: "PNCP — Fonte Oficial (Lei 14.133/2021)", tone: "official" },
        { label: "Contrato Canônico Unificado", tone: "info" }
      ],
      description: "Lista licitações publicadas e em fase de propostas em UM ÚNICO contrato canônico (LicitacaoResumoDTO), combinando o estado dos 4 portais. Filtros opcionais por portal, UF e modalidade. Engine de Resiliência em DUAS camadas: (1) CASCATA SEQUENCIAL — não usa hedge porque a BLL e o BNC são portais sensíveis a martelagem (bloqueiam IPs sob carga); rodar 4 chamadas em paralelo a cada refresh-ahead violaria a quota. A ordem de cascata é ComprasNet → Licitanet → BNC → BLL (do REST mais barato ao scraping mais pesado). (2) REFRESH-AHEAD CACHE com Soft-TTL 30m e Hard-TTL 12h — chaves quentes (filtros usados por dashboards B2B em tempo de pregão) refrescam em background sem prejudicar o consumidor; cache distribuído via Redis para todos os pods. DEGRADAÇÃO PARCIAL: se um ou dois portais falharem, a resposta ainda é 200 com o array 'portaisFalhos' populado — o ERP/dashboard decide se aceita a parcial ou marca a coleta como incompleta. 503 só é emitido quando os 4 portais falham simultaneamente e não há cache stale para servir. Casos de uso: monitoring B2B de oportunidades por NCM/CATSER, scoring automático de pregões compatíveis com o portfólio do fornecedor, dossiê consolidado para due diligence de propostas, alertas de fim-de-prazo via webhooks externos.",
      params: [
        { name: "portal", type: "string", description: "Restringe a um portal específico: comprasnet, bll, bnc, licitanet. Default: agrega todos os 4." },
        { name: "uf", type: "string", description: "UF do órgão promotor (sigla 2 letras, ex: SP, RJ). Aplicado server-side pelos portais que suportam; in-memory nos demais." },
        { name: "modalidade", type: "string", description: "Modalidade canônica: pregao_eletronico, pregao_presencial, concorrencia, dispensa, inexigibilidade, leilao, concurso, dialogo_competitivo." }
      ],
      headers: { "X-Cache": "HIT", "X-Cascade": "ComprasNet→Licitanet→BNC→BLL", "X-Portais-Respondidos": "comprasnet,licitanet,bnc", "X-Portais-Falhos": "bll", "ETag": "\"licitacoes-ativas-SP-pregao_eletronico-v2\"" },
      response: {
        total: 47,
        portaisRespondidos: ["comprasnet", "licitanet", "bnc"],
        portaisFalhos: ["bll"],
        coletadoEm: "2026-05-11T13:45:00Z",
        resultados: [
          {
            portal: "comprasnet",
            identificador: "00394460000141-2026-1230",
            numero: "Pregão Eletrônico 123/2026",
            objetoResumido: "Aquisição de equipamentos de informática (notebooks, monitores e periféricos) para a Secretaria Municipal de Educação.",
            modalidade: "pregao_eletronico",
            uf: "SP",
            orgao: {
              nome: "PREFEITURA DO MUNICÍPIO DE SÃO PAULO",
              uasg: "925000",
              cnpj: "46395000000139",
              municipio: "São Paulo",
              uf: "SP"
            },
            dataAbertura: "2026-06-15T13:00:00Z",
            dataEncerramento: "2026-06-15T18:00:00Z",
            valorEstimado: 245000.00,
            urlOriginal: "https://pncp.gov.br/app/editais/46395000000139/2026/1230"
          },
          {
            portal: "licitanet",
            identificador: "PR-2026-08823",
            numero: "PE 88/2026",
            objetoResumido: "Registro de preços para fornecimento de material escolar para a rede municipal de ensino.",
            modalidade: "pregao_eletronico",
            uf: "PR",
            orgao: {
              nome: "MUNICÍPIO DE CURITIBA",
              cnpj: "76417005000186",
              municipio: "Curitiba",
              uf: "PR"
            },
            dataAbertura: "2026-06-20T14:00:00Z",
            dataEncerramento: "2026-06-20T17:30:00Z",
            valorEstimado: 87320.50,
            urlOriginal: "https://app.licitanet.com.br/processo/PR-2026-08823"
          }
        ]
      }
    },
    {
      title: "Detalhe de Licitação (Itens + Anexos + Datas-marco)",
      method: "GET",
      path: "/v1/licitacoes/{portal}/{identificador}",
      strategy: "Single-Provider + RAC + Normalização de DTO",
      cache: "Soft: 2h / Hard: 12h (licitacoesDetalhe)",
      providers: ["ComprasNet / PNCP", "Licitanet", "BNC", "BLL (Jsoup)"],
      badges: [
        { label: "Contrato Canônico Estendido", tone: "info" }
      ],
      description: "Resolve um edital específico no portal indicado e devolve o contrato canônico EXPANDIDO: itens/lotes com quantidade, unidade, código de catálogo (CATSER/CATMAT no caso federal), valor estimado e flag ME/EPP; anexos (edital, termo de referência, planilha de quantitativos) com URL absoluta no portal; datas-marco (publicação, abertura, encerramento) já normalizadas em UTC; rótulo BRUTO da modalidade preservado em modalidadeOriginal — útil para casos como 'Pregão Eletrônico — SRP' ou 'Reabertura' que o normalizador dobra em PREGAO_ELETRONICO mas o cliente final pode querer ver intacto. Identificador segue o padrão exposto na listagem: para ComprasNet, formato '{cnpjOrgao}-{ano}-{sequencial}' (ex: 00394460000141-2026-1230); para BLL/BNC/Licitanet, slug interno do portal. Em caso de portal fora ou Circuit Breaker aberto, devolve 503 ProblemDetail (RFC 7807) com o providerName em problem.provider e traceId para correlação no Grafana. 404 determinístico quando o portal responde mas o identificador não existe — distingue 'não localizado' de 'não pude verificar'.",
      params: [
        { name: "portal", type: "string", description: "Slug do portal de origem: comprasnet, bll, bnc, licitanet." },
        { name: "identificador", type: "string", description: "Identificador interno do portal (ver campo identificador na listagem)." }
      ],
      headers: { "X-Cache": "MISS", "X-Source": "PNCP-ComprasNet", "X-Provider-Latency-Ms": "412", "ETag": "\"licit-comprasnet-00394460000141-2026-1230\"" },
      response: {
        portal: "comprasnet",
        identificador: "00394460000141-2026-1230",
        numero: "Pregão Eletrônico 123/2026",
        objeto: "Aquisição de equipamentos de informática (notebooks, monitores e periféricos) para a Secretaria Municipal de Educação, conforme especificações técnicas constantes no Anexo I do edital.",
        modalidade: "pregao_eletronico",
        modalidadeOriginal: "Pregão Eletrônico — SRP",
        uf: "SP",
        orgao: {
          nome: "PREFEITURA DO MUNICÍPIO DE SÃO PAULO",
          uasg: "925000",
          cnpj: "46395000000139",
          identificadorPortal: "00394460000141-2026-1230",
          municipio: "São Paulo",
          uf: "SP"
        },
        dataAbertura: "2026-06-15T13:00:00Z",
        dataEncerramento: "2026-06-15T18:00:00Z",
        dataPublicacao: "2026-05-11T11:30:00Z",
        valorEstimado: 245000.00,
        urlOriginal: "https://pncp.gov.br/app/editais/46395000000139/2026/1230",
        situacao: "PUBLICADO",
        itens: [
          {
            numero: 1,
            descricao: "Notebook corporativo, processador 8 núcleos, 16GB RAM, SSD 512GB, tela 14\" Full HD, garantia 36 meses",
            quantidade: 120,
            unidade: "UND",
            codigoCatalogo: "150188",
            valorUnitarioEstimado: 5800.00,
            valorTotalEstimado: 696000.00,
            exclusivoMeEpp: false
          },
          {
            numero: 2,
            descricao: "Monitor LED 24\" Full HD, entradas HDMI e DisplayPort, ajuste de altura, garantia 24 meses",
            quantidade: 240,
            unidade: "UND",
            codigoCatalogo: "150189",
            valorUnitarioEstimado: 1250.00,
            valorTotalEstimado: 300000.00,
            exclusivoMeEpp: true
          }
        ],
        anexos: [
          {
            titulo: "Edital Pregão Eletrônico 123-2026",
            url: "https://pncp.gov.br/app/editais/46395000000139/2026/1230/edital.pdf",
            contentType: "application/pdf",
            tamanhoBytes: 524288
          },
          {
            titulo: "Termo de Referência — Anexo I",
            url: "https://pncp.gov.br/app/editais/46395000000139/2026/1230/anexo-i.pdf",
            contentType: "application/pdf",
            tamanhoBytes: 287456
          }
        ]
      }
    }
  ]
};

export default function DocsPage() {
  const [selectedDomain, setSelectedDomain] = useState("cadastral");
  const [searchQuery, setSearchQuery] = useState("");

  // Auto-scroll to top when domain changes
  React.useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [selectedDomain]);

  const filteredEndpoints = endpoints[selectedDomain as keyof typeof endpoints]?.filter(e => 
    e.path.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Global search for the sidebar
  const allEndpoints = Object.entries(endpoints).flatMap(([domainId, list]) => 
    list.map(e => ({ ...e, domainId }))
  );

  const sidebarSearchResults = searchQuery 
    ? allEndpoints.filter(e => 
        e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.path.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  return (
    <div className="flex min-h-screen bg-background pt-20">
      <div className="fixed inset-0 bg-noise pointer-events-none opacity-[0.03] z-[120]" />
      
      {/* Sidebar - Desktop Only */}
      <aside className="w-72 border-r border-white/5 bg-black/20 hidden lg:block fixed h-full z-10 overflow-y-auto no-scrollbar">
        <div className="p-6">
          <div className="relative mb-8">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Pesquisar manual..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-white/5 border-white/10 text-xs h-9 focus:ring-primary/20"
            />
          </div>
          
          <nav className="space-y-6">
            {searchQuery ? (
              <div>
                <div className="text-[10px] font-bold text-primary uppercase tracking-[0.2em] mb-4 px-2">
                  Resultados da Busca
                </div>
                <div className="space-y-2">
                  {sidebarSearchResults.length > 0 ? (
                    sidebarSearchResults.map((e, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setSelectedDomain(e.domainId);
                          // Clear search if needed, but let's keep it for context as requested
                        }}
                        className="w-full text-left p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:border-primary/30 transition-all group"
                      >
                        <div className="text-[10px] font-bold text-white mb-1 group-hover:text-primary transition-colors">{e.title}</div>
                        <div className="text-[9px] font-mono text-muted-foreground truncate">{e.path}</div>
                      </button>
                    ))
                  ) : (
                    <div className="px-2 text-xs text-muted-foreground italic">Nenhum endpoint encontrado.</div>
                  )}
                </div>
              </div>
            ) : (
              <>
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
              </>
            )}
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-72 p-6 sm:p-10 lg:p-16 overflow-x-hidden">
        <div className="max-w-6xl mx-auto">
          {/* Quick Nav for Mobile */}
          <div className="lg:hidden flex overflow-x-auto gap-2 pb-6 mb-8 border-b border-white/5 no-scrollbar">
             {domains.map((d) => (
               <Button 
                key={d.id} 
                variant="ghost" 
                size="sm" 
                onClick={() => setSelectedDomain(d.id)}
                className={`whitespace-nowrap rounded-full text-[10px] px-4 h-8 ${selectedDomain === d.id ? "bg-primary/10 text-primary" : "text-muted-foreground"}`}
               >
                 {d.name}
               </Button>
             ))}
          </div>

          {selectedDomain === "deploy" ? (
            <SelfHostSection />
          ) : (
            <>
              <header className="mb-12 lg:mb-16">
                <div className="flex items-center gap-2 text-primary mb-4 sm:mb-6">
                  <Zap className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span className="text-[10px] sm:text-xs font-mono font-bold uppercase tracking-widest">Protocolo de Resiliência Ativo</span>
                </div>
                <h1 className="text-3xl sm:text-5xl font-bold tracking-tight mb-4 sm:mb-6 capitalize leading-[1.1]">
                  {selectedDomain} <span className="text-muted-foreground">Endpoints</span>
                </h1>
                <p className="text-muted-foreground text-base sm:text-xl max-w-3xl leading-relaxed">
                  Documentação detalhada para o domínio {selectedDomain}. Projetado para redundância extrema.
                </p>
              </header>

              <div className="space-y-24 sm:space-y-32">
                {filteredEndpoints?.map((endpoint, i) => (
                  <div key={i} className="space-y-8">
                    {/* Entity Sub-header */}
                    <div className="flex items-center gap-4">
                      <div className="h-px flex-1 bg-white/5" />
                      <div className="flex flex-col items-center gap-2 bg-background px-4">
                        <h3 className="text-sm font-bold font-mono text-primary uppercase tracking-[0.3em]">
                          [ {endpoint.title} ]
                        </h3>
                        {endpoint.requires && (
                          <div className={cn(
                            "flex items-center gap-1.5 py-1 px-2 rounded-md",
                            endpoint.requires.isOptional
                              ? "bg-blue-500/10 border border-blue-500/20"
                              : "bg-red-500/10 border border-red-500/20"
                          )}>
                            <Shield className={cn("w-3 h-3", endpoint.requires.isOptional ? "text-blue-400" : "text-red-500")} />
                            <span className={cn(
                              "text-[9px] font-bold uppercase tracking-tighter",
                              endpoint.requires.isOptional ? "text-blue-400" : "text-red-500"
                            )}>
                              {endpoint.requires.isOptional ? "Configuração Opcional" : "Requisição Autenticada"}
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
                                <Shield className={cn(
                                  "w-3 h-3",
                                  badge.tone === "official" ? "text-emerald-400" : "text-blue-400"
                                )} />
                                <span className={cn(
                                  "text-[9px] font-bold uppercase tracking-tighter",
                                  badge.tone === "official" ? "text-emerald-400" : "text-blue-400"
                                )}>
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
                          <div className={cn(
                            "mb-6 p-4 rounded-xl border flex gap-3 items-start",
                            endpoint.requires.isOptional
                              ? "bg-blue-500/5 border-blue-500/10"
                              : "bg-red-500/5 border-red-500/10"
                          )}>
                             {endpoint.requires.isOptional ? (
                               <Info className="w-5 h-5 text-blue-400 shrink-0" />
                             ) : (
                               <AlertTriangle className="w-5 h-5 text-red-500 shrink-0" />
                             )}
                             <div>
                               <div className={cn(
                                 "text-xs font-bold uppercase tracking-widest mb-1",
                                 endpoint.requires.isOptional ? "text-blue-400" : "text-red-500"
                               )}>
                                 {endpoint.requires.isOptional ? "Dica: Melhore a Resiliência" : "Atenção: Configuração Necessária"}
                               </div>
                               <p className="text-xs text-muted-foreground leading-relaxed">
                                 {endpoint.requires.isOptional 
                                   ? `Para garantir o fallback direto na CBL em caso de falha dos outros provedores, configure a variável `
                                   : `Para o funcionamento deste endpoint, configure a variável `}
                                 <code className={cn("font-bold", endpoint.requires.isOptional ? "text-blue-300" : "text-red-400")}>
                                   {endpoint.requires.env}
                                 </code> no seu ambiente.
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

                        <h2 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6 tracking-tight">Visão Geral</h2>
                        <p className="text-sm sm:text-lg text-muted-foreground mb-8 leading-relaxed">
                          {endpoint.description}
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10 sm:mb-12">
                          <div className="p-4 sm:p-5 rounded-xl bg-white/[0.02] border border-white/5">
                            <div className="text-[10px] font-bold text-primary uppercase tracking-widest mb-3 flex items-center gap-2">
                              <Zap className="w-3 h-3" /> Estratégia
                            </div>
                            <div className="text-sm sm:text-base text-white font-bold">{endpoint.strategy}</div>
                            <div className="text-[10px] sm:text-xs text-muted-foreground mt-1">{endpoint.cache}</div>
                          </div>
                          <div className="p-4 sm:p-5 rounded-xl bg-white/[0.02] border border-white/5">
                            <div className="text-[10px] font-bold text-primary uppercase tracking-widest mb-3 flex items-center gap-2">
                              <RefreshCw className="w-3 h-3" /> Provedores
                            </div>
                            <div className="flex flex-wrap gap-2 mt-2">
                              {endpoint.providers.map(p => (
                                <Badge key={p} variant="secondary" className="bg-white/5 text-[8px] sm:text-[9px] hover:bg-white/10 border-white/5">
                                  {p}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="space-y-6 overflow-x-auto">
                          <div className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Parâmetros</div>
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
                                    <td className="px-4 sm:px-6 py-4 font-mono font-bold text-primary">{param.name}</td>
                                    <td className="px-4 sm:px-6 py-4 font-mono text-[10px] sm:text-[11px] text-muted-foreground">{param.type}</td>
                                    <td className="px-4 sm:px-6 py-4 text-gray-400 leading-relaxed">{param.description}</td>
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
                              <span className="text-[9px] sm:text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Request Inspector</span>
                            </div>
                            <Button size="icon" variant="ghost" className="h-7 w-7 sm:h-8 sm:w-8 text-muted-foreground hover:text-primary transition-colors">
                              <Copy className="w-3 h-3 sm:w-4 sm:h-4" />
                            </Button>
                          </div>
                          
                          <Tabs defaultValue="response">
                            <div className="px-4 sm:px-6 py-2 border-b border-white/5 bg-white/[0.02]">
                              <TabsList className="bg-transparent h-auto p-0 gap-4 sm:gap-6">
                                <TabsTrigger value="response" className="text-[9px] sm:text-[10px] font-bold p-0 pb-2 bg-transparent border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary rounded-none uppercase tracking-widest">Response</TabsTrigger>
                                <TabsTrigger value="headers" className="text-[9px] sm:text-[10px] font-bold p-0 pb-2 bg-transparent border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary rounded-none uppercase tracking-widest">Headers</TabsTrigger>
                              </TabsList>
                            </div>
                            
                            <TabsContent value="response" className="p-4 sm:p-6 m-0 bg-black/40 overflow-x-auto">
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
                ))}
              </div>

              <ErrorHandlingSection />
            </>
          )}
        </div>
        <Footer />
      </main>
    </div>
  );
}

function ErrorHandlingSection() {
  return (
    <section className="mt-24 sm:mt-40 pt-12 sm:pt-20 border-t border-white/5">
      <div className="flex items-center gap-3 mb-6 sm:mb-8">
        <AlertTriangle className="w-5 h-5 sm:w-6 sm:h-6 text-red-500" />
        <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">Erros & Status Codes</h2>
      </div>
      <p className="text-sm sm:text-lg text-muted-foreground mb-8 sm:mb-12 max-w-3xl leading-relaxed">
        Padrão <code className="text-white">RFC 7807</code> para reportar falhas críticas.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
        <Card className="bg-card border-red-500/10">
          <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 pb-4">
             <div className="font-bold text-red-500 font-mono tracking-tighter text-xs sm:text-sm">HTTP 503 SERVICE UNAVAILABLE</div>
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
             <div className="font-bold text-white font-mono tracking-tighter text-xs sm:text-sm">HTTP 404 NOT FOUND</div>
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

function SelfHostSection() {
  return (
    <div className="max-w-4xl">
      <header className="mb-12 sm:mb-16">
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight mb-4 sm:mb-6">Self-Host <span className="text-muted-foreground">Deploy</span></h1>
        <p className="text-sm sm:text-xl text-muted-foreground leading-relaxed">
          O Cerne é desenhado para ser rodado em sua própria infraestrutura.
        </p>
      </header>

      <div className="space-y-10 sm:space-y-12">
        <section className="space-y-6">
          <h3 className="text-xl sm:text-2xl font-bold flex items-center gap-3">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary text-xs sm:text-sm font-black">1</div>
            Dependências
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 sm:p-6 rounded-2xl bg-white/[0.02] border border-white/5">
              <div className="font-bold mb-2 text-sm sm:text-base">Redis 7.0+</div>
              <p className="text-xs sm:text-sm text-muted-foreground">Essencial para o RefreshAheadCache.</p>
            </div>
            <div className="p-4 sm:p-6 rounded-2xl bg-white/[0.02] border border-white/5">
              <div className="font-bold mb-2 text-sm sm:text-base">JDK 21 (LTS)</div>
              <p className="text-xs sm:text-sm text-muted-foreground">Virtual Threads (Project Loom).</p>
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <h3 className="text-xl sm:text-2xl font-bold flex items-center gap-3">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary text-xs sm:text-sm font-black">2</div>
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
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary text-xs sm:text-sm font-black">3</div>
            Environment Variables
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 sm:p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-primary/20 transition-colors">
              <div className="font-bold mb-2 text-sm sm:text-base text-primary font-mono tracking-tighter">GATEWAY_JURIDICO_SANCOES_CGU_API_KEY</div>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">Chave do Portal da Transparência para o módulo de Sanções (CEIS/CNEP).</p>
            </div>
            <div className="p-4 sm:p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-primary/20 transition-colors">
              <div className="font-bold mb-2 text-sm sm:text-base text-primary font-mono tracking-tighter">GATEWAY_SISAB_SIDECAR_URL</div>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">URL do container Python/Selenium para automação de certidões e SISAB.</p>
            </div>
            <div className="p-4 sm:p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-primary/20 transition-colors">
              <div className="font-bold mb-2 text-sm sm:text-base text-primary font-mono tracking-tighter">GATEWAY_FLARESOLVERR_URL</div>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">URL do FlareSolverr para bypass de Cloudflare em provedores governamentais.</p>
            </div>
            <div className="p-4 sm:p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-primary/20 transition-colors">
              <div className="font-bold mb-2 text-sm sm:text-base text-primary font-mono tracking-tighter">SPRING_DATA_REDIS_HOST</div>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">Endereço do Redis para cache de alta performance e resiliência.</p>
            </div>
          </div>
        </section>

        <section className="space-y-8">
          <h3 className="text-xl sm:text-2xl font-bold flex items-center gap-3">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary text-xs sm:text-sm font-black">4</div>
            Configuração de API Keys e Tokens
          </h3>
          <p className="text-sm sm:text-base text-muted-foreground mb-6">
            Alguns provedores exigem autenticação explícita. Configure as chaves abaixo no seu arquivo <code className="text-primary">.env</code> ou no bloco de ambiente do Docker Compose.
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
                <tr className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 sm:px-6 py-4 font-bold">CGU / Transparência</td>
                  <td className="px-4 sm:px-6 py-4 font-mono text-primary">GATEWAY_JURIDICO_SANCOES_CGU_API_KEY</td>
                  <td className="px-4 sm:px-6 py-4"><Badge className="bg-red-500/10 text-red-500 border-red-500/20">Obrigatório</Badge></td>
                </tr>
                <tr className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 sm:px-6 py-4 font-bold">DataJud / CNJ</td>
                  <td className="px-4 sm:px-6 py-4 font-mono text-primary">GATEWAY_JURIDICO_PROCESSOS_DATAJUD_API_KEY</td>
                  <td className="px-4 sm:px-6 py-4"><Badge variant="outline" className="text-muted-foreground border-white/10">Opcional</Badge></td>
                </tr>
                <tr className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 sm:px-6 py-4 font-bold">Keplaca (Placa Fallback)</td>
                  <td className="px-4 sm:px-6 py-4 font-mono text-primary">GATEWAY_PLACA_KEPLACA_TOKEN</td>
                  <td className="px-4 sm:px-6 py-4"><Badge variant="outline" className="text-muted-foreground border-white/10">Opcional</Badge></td>
                </tr>
                <tr className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 sm:px-6 py-4 font-bold">CBL (ISBN)</td>
                  <td className="px-4 sm:px-6 py-4 font-mono text-primary">GATEWAY_ISBN_CBL_API_KEY</td>
                  <td className="px-4 sm:px-6 py-4"><Badge variant="outline" className="text-muted-foreground border-white/10">Opcional</Badge></td>
                </tr>
                <tr className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 sm:px-6 py-4 font-bold">FlareSolverr (Sidecar)</td>
                  <td className="px-4 sm:px-6 py-4 font-mono text-primary">GATEWAY_FLARESOLVERR_URL</td>
                  <td className="px-4 sm:px-6 py-4"><Badge className="bg-red-500/10 text-red-500 border-red-500/20">Obrigatório</Badge></td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
