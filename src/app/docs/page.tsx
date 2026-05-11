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
      title: "CEP (Endereçamento)",
      method: "GET",
      path: "/v1/cep/{cep}",
      strategy: "Hedged Request + RAC",
      cache: "Soft: 7d / Hard: 30d",
      providers: ["ViaCEP", "BrasilAPI", "AwesomeAPI"],
      description: "Consulta de endereços completos com corrida de provedores (Hedged). O primeiro a responder vence. Resultados enriquecidos com IBGE via pipeline interno.",
      params: [
        { name: "cep", type: "string", description: "O CEP a ser consultado (8 dígitos numéricos)." }
      ],
      headers: { "X-Cache": "HIT", "X-Hedged": "true" },
      response: {
        cep: "01001000",
        logradouro: "Praça da Sé",
        bairro: "Sé",
        localidade: "São Paulo",
        uf: "SP",
        ibge: "3550308",
        ddd: "11"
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
      title: "Câmbio (Moedas)",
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
    }
  ],
  insights: [
    {
      title: "Health Score B2B",
      method: "GET",
      path: "/api/v1/insights/health-score/{cnpj}",
      strategy: "Parallel Orchestration",
      cache: "Composite",
      requires: { env: "GATEWAY_SISAB_SIDECAR_URL", label: "Sidecar Required" },
      providers: ["CNPJ", "CNAE", "Heuristics"],
      description: "Dossiê agregador para onboarding B2B. Orquestra múltiplos domínios internos incluindo auditoria de saúde.",
      params: [
        { name: "cnpj", type: "string", description: "CNPJ 14 dígitos." }
      ],
      headers: { "X-Insight-Engine": "V1" },
      response: {
        cnpj: "00000000000191",
        ramoAtividade: "Saúde",
        scoreSaude: "ALTO",
        recomendacao: "Liberar módulo financeiro APS"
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
