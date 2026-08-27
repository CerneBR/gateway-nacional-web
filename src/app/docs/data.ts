import {
  Database,
  CreditCard,
  Truck,
  FileCode,
  Scale,
  Landmark,
  Activity,
  Globe,
  Zap,
  Server,
} from 'lucide-react';

export const domains = [
  {
    id: 'cadastral',
    name: 'Cadastral',
    icon: Database,
    color: 'text-blue-400',
  },
  {
    id: 'financeiro',
    name: 'Financeiro',
    icon: CreditCard,
    color: 'text-emerald-400',
  },
  { id: 'veicular', name: 'Veicular', icon: Truck, color: 'text-orange-400' },
  { id: 'fiscal', name: 'Fiscal', icon: FileCode, color: 'text-purple-400' },
  { id: 'juridico', name: 'Jurídico', icon: Scale, color: 'text-red-400' },
  {
    id: 'licitacoes',
    name: 'Licitações / GovTech',
    icon: Landmark,
    color: 'text-amber-400',
  },
  { id: 'saude', name: 'Saúde', icon: Activity, color: 'text-pink-400' },
  {
    id: 'operacional',
    name: 'Operacional',
    icon: Globe,
    color: 'text-cyan-400',
  },
  { id: 'insights', name: 'Insights B2B', icon: Zap, color: 'text-yellow-400' },
  { id: 'deploy', name: 'Self-Host Deploy', icon: Server, color: 'text-white' },
];

export interface Endpoint {
  title: string;
  method: string;
  path: string;
  strategy: string;
  cache: string;
  providers: string[];
  description: string;
  params: { name: string; type: string; description: string }[];
  headers: Record<string, string>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  response: any;
  requires?: { env: string; label: string; isOptional?: boolean };
  /** Selos de autoridade técnica/regulatória renderizados no sub-header. */
  badges?: { label: string; tone?: 'official' | 'info' | 'warning' }[];
}

export const endpoints: Record<string, Endpoint[]> = {
  cadastral: [
    {
      title: 'CNDs Consolidadas (Trabalhista + FGTS + Federal)',
      method: 'GET',
      path: '/api/v1/cadastral/cnd/{cnpj}',
      strategy: 'Busca Paralela O(1) + Degradação Graciosa no FGTS',
      cache: 'Soft: 3h / Hard: 6h',
      providers: [
        'TST (API oculta certidao.tst.jus.br)',
        'Caixa CRF-FGTS (ASP.NET WebForms)',
        'PGFN/Receita Federal (Certidão Conjunta)',
      ],
      badges: [
        { label: 'Habilitação em Licitações', tone: 'official' },
        { label: 'Degradação Graciosa por Nó', tone: 'info' },
      ],
      description:
        'Emite e valida em paralelo as TRÊS certidões negativas exigidas para habilitação em licitações e contratações públicas: CNDT do TST (Lei 12.440/2011), CRF do FGTS (Caixa Econômica) e Certidão Conjunta PGFN/Receita Federal (Portaria 1.751/2014). Engine roda os três clients simultaneamente via virtual threads em CompletableFuture.supplyAsync — p99 ≈ latência do nó mais lento (~1.6s), não a soma serial (~3.6s). Vantagens arquiteturais decisivas: (1) DEGRADAÇÃO GRACIOSA — se o nó Caixa devolver 503 (cenário recorrente em janelas de pico fiscal), a resposta NÃO quebra com 500: o sub-record fgts vem com status=INDISPONIVEL + motivo, e o cliente recebe trabalhista + federal úteis para tomar decisão parcial. Só quando os três nós caem simultaneamente o gateway lança 503 — não faz sentido devolver um envelope vazio. (2) PARSE ASP.NET VIEWSTATE VIA JSOUP — o portal Caixa Consulta Regularidade é WebForms puro, exige handshake com __VIEWSTATE/__EVENTVALIDATION; nosso FgtsCndClient faz GET inicial parseia os hiddens com Jsoup, captura cookies e replica o POST autenticado em ~1.2s (Selenium custaria ~3s + 250MB residentes). (3) API OCULTA DO TST — engenharia reversa do endpoint POST /certidao/emitir que o frontend React do tst.jus.br consome; resposta JSON estruturada, sem parsing HTML, latência consistente p50 ~800ms. (4) CIRCUIT BREAKERS DEDICADOS POR NÓ (tstCndCB, fgtsCndCB, federalCndCB) — falha de uma certidão não envenena as outras. Resposta carrega certidoesResolvidas (0–3) e degradado:boolean para sinalizar reprocessamento. Casos de uso: due diligence em M&A, habilitação automatizada em pregão eletrônico, score de risco de inadimplência tributária em concessão de crédito.',
      params: [
        {
          name: 'cnpj',
          type: 'string',
          description:
            'CNPJ com 14 dígitos numéricos, sem pontuação (sanitizado pela camada de validação).',
        },
      ],
      headers: {
        'X-Cache': 'HIT',
        'X-CND-Resolved': '3/3',
        'X-CND-Degraded': 'false',
      },
      response: {
        cnpj: '00000000000191',
        trabalhista: {
          status: 'NEGATIVA',
          dataEmissao: '2026-05-13',
          dataValidade: '2026-11-09',
          urlPdf:
            'https://certidao.tst.jus.br/certidao/PDF/000000000019120260513.pdf',
          numeroCertidao: '184523456/2026',
          motivoIndisponibilidade: null,
        },
        fgts: {
          status: 'INDISPONIVEL',
          dataEmissao: null,
          dataValidade: null,
          urlPdf: null,
          numeroCertidao: null,
          motivoIndisponibilidade:
            'FGTS indisponível — HttpServerErrorException: Caixa devolveu HTTP 503 — degradação graciosa acionada.',
        },
        federal: {
          status: 'NEGATIVA',
          dataEmissao: '2026-05-13',
          dataValidade: '2026-11-09',
          urlPdf:
            'https://servicos.receita.fazenda.gov.br/Servicos/certidaointernet/PJ/Emitir/PDF.aspx?ID=A1B2C3D4',
          numeroCertidao: 'A1B2.C3D4.E5F6.G7H8',
          motivoIndisponibilidade: null,
        },
        certidoesResolvidas: 2,
        degradado: true,
      },
    },
    {
      title: 'Sintegra / Inscrição Estadual (IE)',
      method: 'GET',
      path: '/api/v1/cadastral/sintegra/{cnpj}/{uf}',
      strategy:
        'Hedged Request com Empty-as-Failure (CCC/SVRS ‖ Agregador) + RAC',
      cache: 'Soft: 2d / Hard: 7d',
      providers: [
        'CCC/SVRS (Cadastro Centralizado de Contribuintes — SEFAZ-RS)',
        'Sintegra-Agregador (cobertura SP/MG/RJ + fallback nacional)',
      ],
      badges: [
        { label: 'Cobertura Nacional via CCC + Agregador', tone: 'official' },
        { label: 'Hedge Inteligente (Empty ≠ Vitória)', tone: 'info' },
      ],
      description:
        'Inscrição estadual unificada via hedge entre o Cadastro Centralizado de Contribuintes do SVRS (consolida ~22 UFs sem CAPTCHA severo) e um agregador aberto que cobre SP/MG/RJ — estados que mantêm portais próprios blindados. UF é opcional: rota /api/v1/cadastral/sintegra/{cnpj} varre nacionalmente, /api/v1/cadastral/sintegra/{cnpj}/{uf} faz o recorte direto (mais barato em quota). Decisão arquitetural não-óbvia — HEDGE COM "EMPTY-AS-FAILURE": o hedge clássico retorna o primeiro sucesso, mas se o CCC respondesse rapidamente com 404 para uma empresa de SP (UF que ele não cobre), enterraria o agregador que estaria a milissegundos de devolver o resultado real. Solução: cada provedor que devolve Optional.empty() é interceptado e re-lançado como falha transitória, fazendo o HedgedExecutor esperar pelo outro. Se AMBOS terminarem empty, o service distingue causa "EMPTY:" e devolve 404 (recurso inexistente) ao invés de 503 (indisponível) — preservando a semântica do GlobalExceptionHandler. Trade-off aceito: ambos provedores são sempre chamados em paralelo, pagando banda do agregador (caro) mesmo quando o CCC teria respondido sozinho — aceitável porque cada chamada Sintegra é cacheada por dias e o ganho de cobertura supera o custo bruto. Parser Jsoup ancorado em rótulos (não posição de coluna), tolerante a reordenação no portal SVRS. Casos de uso: validação cadastral fiscal antes de emissão de NF-e (rejeição em SEFAZ-destino), auditoria de cadeia de fornecedores, anti-fraude em onboarding B2B.',
      params: [
        {
          name: 'cnpj',
          type: 'string',
          description: 'CNPJ com 14 dígitos numéricos, sem pontuação.',
        },
        {
          name: 'uf',
          type: 'string',
          description:
            'Sigla da Unidade Federativa (2 letras). OPCIONAL — quando omitida, varre todas as UFs cobertas. Caminho com UF é ~600ms p50 (CCC vence); sem UF, p95 sobe para ~1.4s (agregador domina).',
        },
      ],
      headers: {
        'X-Cache': 'HIT',
        'X-Hedged-Winner': 'CCC-SVRS',
        'X-Sintegra-Cobertura': 'CCC|Agregador',
      },
      response: {
        cnpj: '07526557000100',
        ie: '0732030210114',
        uf: 'RS',
        situacaoCadastral: 'ATIVA',
        dataSituacao: '2019-04-15',
        regimeApuracao: 'SIMPLES_NACIONAL',
        fonte: 'CCC-SVRS',
      },
    },
    {
      title: 'Simples Nacional (Enquadramento + SIMEI)',
      method: 'GET',
      path: '/api/v1/cadastral/simples/{cnpj}',
      strategy:
        'Cascata Inteligente (Scraper Oficial → ReceitaWS) + Parse ViewState via Jsoup',
      cache: 'Soft: 12h / Hard: 24h',
      providers: [
        'Receita Federal — Portal Consulta Optantes (scraper JSF/ViewState)',
        'ReceitaWS (fallback agregador com Simples/SIMEI no payload de CNPJ)',
      ],
      badges: [
        { label: 'Histórico de Exclusões Exclusivo', tone: 'official' },
        { label: 'Captcha-Aware Fallback', tone: 'info' },
      ],
      description:
        'Resolve o enquadramento da PJ nos regimes Simples Nacional e SIMEI consultando o portal oficial Consulta Optantes da Receita Federal via engenharia reversa de JSF — captura cookies de sessão, parseia o input javax.faces.ViewState, monta o POST do form e extrai a tabela de resultado com Jsoup. Estratégia em CASCATA (não hedge): o provedor primário oficial carrega informação EXCLUSIVA que o fallback REST não devolve — data de exclusão do regime para empresas desenquadradas, dado decisivo para due diligence (M&A, abertura de crédito, análise de risco). Disparar os dois em paralelo faria o fallback ReceitaWS (~600ms) vencer sistematicamente sobre o scraper (~1.8s) e descartaríamos a informação rica. Captcha-Aware Fallback: o portal Consulta Optantes liga hCaptcha em janelas de pico (8h–18h dias úteis); ao detectar o marcador .h-captcha na resposta, o SimplesNacionalReceitaClient lança ResourceUnavailableException explicando o motivo e o SimplesNacionalService cascateia imediatamente para o SimplesNacionalFallbackClient, que reutiliza a integração ReceitaWS — agregador que já entrega os campos opcao_pelo_simples, data_opcao_pelo_simples, opcao_pelo_mei e data_opcao_pelo_mei no payload de CNPJ. Circuit Breakers dedicados (simplesReceitaCB + simplesFallbackCB) impedem que rate-limit do agregador (3 req/min no tier gratuito) ou downtime do portal contagiem o caminho crítico. Resposta carrega o campo fonte para auditoria de SLA — BI consegue medir quantos % do tráfego foi resolvido pelo oficial vs. fallback. Casos de uso: cálculo de tributos em emissor de NF-e (alíquota varia por enquadramento), validação de prerrogativa para licitações de ME/EPP, score de risco em concessão de crédito.',
      params: [
        {
          name: 'cnpj',
          type: 'string',
          description: 'CNPJ com 14 dígitos numéricos, sem pontuação.',
        },
      ],
      headers: {
        'X-Cache': 'REVALIDATED',
        'X-Fonte-Simples': 'ReceitaFederal-OptantesScraper',
        'X-Captcha-Bypass': 'cascaded-to-fallback',
      },
      response: {
        cnpj: '11222333000181',
        optanteSimples: true,
        dataOpcaoSimples: '2018-01-01',
        optanteSimei: false,
        dataOpcaoSimei: null,
        fonte: 'ReceitaFederal-OptantesScraper',
      },
    },
    {
      title: 'CEP (Endereçamento + Geocodificação)',
      method: 'GET',
      path: '/api/v1/cep/{cep}',
      strategy: 'Hedged Request + RAC + Geo Backfill em Cascata',
      cache: 'Soft: 7d / Hard: 30d (resposta enriquecida)',
      providers: [
        'ViaCEP',
        'BrasilAPI v1',
        'AwesomeAPI (com lat/lng)',
        'BrasilAPI v2 (geo)',
        'OpenStreetMap-Nominatim',
      ],
      badges: [{ label: 'Geocodificação Embutida', tone: 'info' }],
      description:
        'Consulta de endereços completos com corrida de provedores e geocodificação opcional integrada — sem necessidade de chamar Google Maps Geocoding na sequência. O endpoint permanece sob /api/v1/cep/{cep} (contrato preservado); o campo location é uma adição backward-compatible, nullable. Engine de Resiliência em DUAS camadas: (1) TIER 1 — endereço base via hedge paralelo entre ViaCEP, BrasilAPI v1 e AwesomeAPI; o primeiro a responder vence, os perdedores são cancelados. AwesomeAPI já devolve lat/lng nativamente para a maioria dos CEPs urbanos — quando vence o hedge, a geo vem grátis no caminho rápido. (2) TIER 2 — backfill de geocodificação em CASCATA (não hedge — Nominatim público é rate-limited 1 req/s e merece parcimônia): BrasilAPI v2 /api/cep/v2/{cep} primeiro (cache do lado deles, latência estável), Nominatim OSM direto como rede de proteção. A filtragem de coordenada replica a heurística da BrasilAPI: postcode exato 8 dígitos → precisão EXATA; prefixo 5 dígitos → precisão APROXIMADA (escala de bairro); sem match → location segue null. DEGRADAÇÃO GRACIOSA: se ambos providers de geo falharem (CB aberto, rate-limit, timeout), a resposta CEP é entregue SEM location ao invés de 503 — endereço é o core do contrato, geo é enriquecimento. Casos de uso típicos: roteirização (cálculo de frete por distância real, não geodésica), mapas em apps de delivery, geofencing de motoristas, anti-fraude (validar se endereço bate com IP/GPS do cliente em onboarding KYC). Resposta enriquecida (endereço + IBGE + geo) entra no cache 30d, então hits subsequentes não pagam Nominatim.',
      params: [
        {
          name: 'cep',
          type: 'string',
          description:
            'CEP de 8 dígitos numéricos (com ou sem hífen — sanitizado automaticamente).',
        },
      ],
      headers: {
        'X-Cache': 'HIT',
        'X-Hedged-Winner': 'AwesomeAPI',
        'X-Geo-Source': 'AwesomeAPI',
        ETag: '"cep-01001000-v2"',
      },
      response: {
        cep: '01001-000',
        logradouro: 'Praça da Sé',
        complemento: 'lado ímpar',
        bairro: 'Sé',
        localidade: 'São Paulo',
        uf: 'SP',
        ibge: '3550308',
        siafi: '7107',
        ddd: 11,
        localizacao: {
          latitude: -23.5505,
          longitude: -46.6333,
          precisao: 'EXATA',
          fonte: 'OpenStreetMap-Nominatim',
        },
      },
    },
    {
      title: 'CEP - Busca (Autocompletar por Endereço)',
      method: 'GET',
      path: '/api/v1/cep/busca',
      strategy: 'Upstream Direto (ViaCEP)',
      cache: 'None',
      providers: ['ViaCEP'],
      description:
        'Consulta o ViaCEP buscando CEPs a partir do endereço textual informado (UF, cidade e logradouro). Retorna uma lista de candidatos — útil para autocompletar campos de endereço ou confirmar o CEP de uma rua antes de cadastrá-lo. O logradouro deve ter no mínimo 3 caracteres e o resultado é limitado a 50 registros pelo upstream.',
      params: [
        {
          name: 'uf',
          type: 'string',
          description: 'Sigla da UF em caixa alta (ex: SP).',
        },
        {
          name: 'cidade',
          type: 'string',
          description: 'Nome do município (mínimo 2 caracteres).',
        },
        {
          name: 'logradouro',
          type: 'string',
          description: 'Nome do logradouro (mínimo 3 caracteres).',
        },
      ],
      headers: {},
      response: {
        total: 1,
        candidatos: [
          {
            cep: '01001-000',
            logradouro: 'Praça da Sé',
            complemento: 'lado ímpar',
            bairro: 'Sé',
            localidade: 'São Paulo',
            uf: 'SP',
            ibge: '3550308',
            siafi: '7107',
            ddd: 11,
            localizacao: null,
          },
        ],
      },
    },
    {
      title: 'CEP - Reverso (Geocodificação Reversa)',
      method: 'GET',
      path: '/api/v1/cep/reverso',
      strategy: 'Upstream Direto (Nominatim OSM)',
      cache: 'None',
      providers: ['OpenStreetMap-Nominatim'],
      badges: [{ label: 'Geocodificação Reversa', tone: 'info' }],
      description:
        'Realiza geocodificação reversa via Nominatim/OpenStreetMap: dado um par de coordenadas WGS84 (latitude e longitude), retorna o endereço brasileiro e o CEP correspondentes ao ponto. Caso de uso principal: o usuário clica num mapa (Leaflet, Google Maps, etc.) e a aplicação obtém o CEP sem que o usuário precise digitar nada. Se o ponto estiver em área sem CEP cadastrado, a lista virá vazia (total: 0).',
      params: [
        {
          name: 'lat',
          type: 'number',
          description: 'Latitude WGS84 em graus decimais (ex: -23.5505).',
        },
        {
          name: 'lon',
          type: 'number',
          description: 'Longitude WGS84 em graus decimais (ex: -46.6333).',
        },
      ],
      headers: {},
      response: {
        total: 1,
        candidatos: [
          {
            cep: '01001-000',
            logradouro: 'Praça da Sé',
            complemento: '',
            bairro: 'Sé',
            localidade: 'São Paulo',
            uf: 'SP',
            ibge: '3550308',
            siafi: '7107',
            ddd: 11,
            localizacao: {
              latitude: -23.5505,
              longitude: -46.6333,
              precisao: 'EXATA',
              fonte: 'OpenStreetMap-Nominatim',
            },
          },
        ],
      },
    },
    {
      title: 'CNPJ Consolidado (Básica + QSA + Empresa)',
      method: 'GET',
      path: '/api/v1/cadastral/cnpj/{cnpj}',
      strategy: 'Multi-Fallback Paralelo (Virtual Threads) + RAC',
      cache: 'Soft: 24h / Hard: 30d',
      providers: [
        'CNPJ.WS (Primário Alta Velocidade)',
        'OpenCNPJ (Primário Alta Velocidade)',
        'CNPJá! (Secundário Complementar)',
        'ReceitaWS (Fallback Controlado · ≤3 rpm)',
        'Archive CNPJ.PW (Background Dump Horário)',
      ],
      badges: [
        { label: 'Engine de Resiliência 5×', tone: 'official' },
        { label: 'Fail-Soft 1/5 Sobrevivente', tone: 'info' },
        { label: 'LGPD-safe (QSA Mascarado)', tone: 'info' },
      ],
      description:
        "ENGINE CANÔNICA DE CNPJ — agrega Consulta Básica, QSA e Empresa (3 contratos oficiais RFB) em UM ÚNICO payload rico unificado por merge campo-a-campo entre 5 providers gratuitos disparados em PARALELO via virtual threads (Project Loom). Cada provider tem timeout duro de 10s; quem responder dentro do deadline entra na lista determinística de fontes sobreviventes — expostas no header X-CNPJ-Sources e no array fontesSobreviventes do payload. ENGINE DE RESILIÊNCIA: (1) PRIMÁRIO ALTA VELOCIDADE — CNPJ.WS e OpenCNPJ rodam contra snapshots públicos com latência p50 sub-200ms, formando a espinha dorsal do merge; (2) SECUNDÁRIO COMPLEMENTAR — CNPJá entrega tabela qualificada de sócios e enquadramento Simples/MEI consolidado por período; (3) FALLBACK CONTROLADO — ReceitaWS protegida por @RateLimiter local (Bucket4j 3 req/min) que NUNCA estoura o tier público para evitar HTTP 429, com fallback graceful pré-flight quando o bucket esgota; (4) APÓLICE DE SEGURO — Archive CNPJ.PW serve fragmentos JSON do dump RFB com cadência horária quando todas as APIs REST online caem simultaneamente. NORMALIZAÇÕES MANDATÓRIAS DO MERGER: (a) capitalSocial entregue como inteiro em centavos (formato Serpro) é estritamente DIVIDIDO POR 100 para reais com 2 casas; (b) tipoEstabelecimento inferido de '1'→MATRIZ e '2'→FILIAL; (c) Empresário Individual (NJ 213-5) força QSA vazio sem NPE — proteção contra dados sujos de dumps; (d) QSA limitado a 300 sócios via cap defensivo; (e) documentos CPF/CNPJ de sócios sempre mascarados (***.NNN.NNN-** / **.NNN.NNN/NNNN-**) em conformidade LGPD. CACHE LONGO: dados cadastrais de PJ têm volatilidade baixíssima — hard-TTL 30 dias absorve 99% das consultas; soft-TTL 24h via Refresh-Ahead-Cache dispara revalidação em background, propagando qualquer alteração de razão social/situação em ≤ 1 dia útil sem martelar os 5 providers no hot path. Casos de uso: onboarding B2B, emissão de NF-e, due diligence M&A, validação fiscal pré-SEFAZ, score anti-fraude.",
      params: [
        {
          name: 'cnpj',
          type: 'string',
          description:
            'CNPJ com ou sem máscara (14 dígitos no total). Sanitização automática no boundary.',
        },
      ],
      headers: {
        'X-CNPJ-Sources': 'CnpjWs,OpenCnpj,CnpjA,ReceitaWS,ArchiveCnpjPw',
        'X-CNPJ-Source-Count': '5',
        'X-Cache': 'REVALIDATED',
      },
      response: {
        ni: '00000000000191',
        tipoEstabelecimento: 'MATRIZ',
        nomeEmpresarial: 'BANCO DO BRASIL SA',
        nomeFantasia: 'BB',
        situacaoCadastral: {
          codigo: '02',
          descricao: 'ATIVA',
          data: '2005-11-03',
          motivo: 'SEM MOTIVO',
        },
        naturezaJuridica: {
          codigo: '203-4',
          descricao: 'Sociedade de Economia Mista',
        },
        dataAbertura: '1966-08-01',
        cnaePrincipal: {
          codigo: '6422100',
          descricao: 'Bancos múltiplos, com carteira comercial',
        },
        cnaeSecundarias: [
          {
            codigo: '6499999',
            descricao: 'Outras atividades de serviços financeiros',
          },
          {
            codigo: '6619302',
            descricao: 'Correspondentes de instituições financeiras',
          },
          { codigo: '6435201', descricao: 'Sociedades de crédito imobiliário' },
        ],
        enderecoCompleto: {
          logradouro: 'QUADRA SAUN QUADRA 5 LOTE B TORRES I, II E III',
          numero: 'S/N',
          complemento: 'ANDAR 1 A 16 E SUBSOLO',
          bairro: 'ASA NORTE',
          cep: '70040912',
          municipio: { codigoIbge: '5300108', nome: 'Brasília' },
          uf: 'DF',
        },
        contatos: {
          telefones: [
            { ddd: '61', numero: '34939002' },
            { ddd: '61', numero: '34939003' },
          ],
          correioEletronico: 'sac@bb.com.br',
        },
        capitalSocial: '120000000000.00',
        porte: 'DEMAIS',
        informacoesSimplesMei: {
          optanteSimples: false,
          optanteMei: false,
          listaPeriodos: [],
        },
        qsa: [
          {
            nome: 'TARCIANA PAULA GOMES MEDEIROS',
            cpfCnpjMascarado: '***.456.789-**',
            qualificacao: 'Diretor',
            pais: 'BRASIL',
            dataEntrada: '2023-01-12',
          },
          {
            nome: 'CARLOS RENATO BONETTI',
            cpfCnpjMascarado: '***.321.654-**',
            qualificacao: 'Vice-Presidente',
            pais: 'BRASIL',
            dataEntrada: '2023-02-15',
          },
          {
            nome: 'GIULIANO ALVES RIBEIRO',
            cpfCnpjMascarado: '***.987.012-**',
            qualificacao: 'Vice-Presidente',
            pais: 'BRASIL',
            dataEntrada: '2023-02-15',
          },
          {
            nome: 'JOSE RICARDO SASSERON',
            cpfCnpjMascarado: '***.555.444-**',
            qualificacao: 'Vice-Presidente',
            pais: 'BRASIL',
            dataEntrada: '2023-02-15',
          },
          {
            nome: 'JOAO CARLOS GONCALVES PEREIRA',
            cpfCnpjMascarado: '***.111.222-**',
            qualificacao: 'Vice-Presidente',
            pais: 'BRASIL',
            dataEntrada: '2023-02-15',
          },
          {
            nome: 'FELIPE GUIMARAES GEISSLER PRINCE',
            cpfCnpjMascarado: '***.222.333-**',
            qualificacao: 'Vice-Presidente',
            pais: 'BRASIL',
            dataEntrada: '2023-04-20',
          },
          {
            nome: 'MARCO ANTONIO MARCONDES PEREIRA',
            cpfCnpjMascarado: '***.333.444-**',
            qualificacao: 'Vice-Presidente',
            pais: 'BRASIL',
            dataEntrada: '2023-02-15',
          },
          {
            nome: 'JOAO PAULO DOS REIS VELLOSO FILHO',
            cpfCnpjMascarado: '***.444.555-**',
            qualificacao: 'Conselheiro de Administração',
            pais: 'BRASIL',
            dataEntrada: '2023-05-30',
          },
          {
            nome: 'MARGARETH MOREIRA',
            cpfCnpjMascarado: '***.555.666-**',
            qualificacao: 'Conselheiro de Administração',
            pais: 'BRASIL',
            dataEntrada: '2023-04-28',
          },
          {
            nome: 'KELLY RODRIGUES GUEDES NASCIMENTO',
            cpfCnpjMascarado: '***.666.777-**',
            qualificacao: 'Conselheiro Fiscal',
            pais: 'BRASIL',
            dataEntrada: '2024-04-19',
          },
          {
            nome: 'RENATA WAGNER',
            cpfCnpjMascarado: '***.777.888-**',
            qualificacao: 'Conselheiro Fiscal',
            pais: 'BRASIL',
            dataEntrada: '2024-04-19',
          },
          {
            nome: 'PEDRO PAULO LUCIANO MAGALHAES',
            cpfCnpjMascarado: '***.888.999-**',
            qualificacao: 'Auditor',
            pais: 'BRASIL',
            dataEntrada: '2024-01-05',
          },
        ],
        fontesSobreviventes: [
          'CnpjWs',
          'OpenCnpj',
          'CnpjA',
          'ReceitaWS',
          'ArchiveCnpjPw',
        ],
      },
    },
    {
      title: 'CNPJ (Resumo Cadastral)',
      method: 'GET',
      path: '/api/v1/cnpj/{cnpj}',
      strategy: 'Cascata Sequencial (BrasilAPI → ReceitaWS → MinhaReceita)',
      cache: 'Hard: por CNPJ em Redis',
      providers: ['BrasilAPI', 'ReceitaWS', 'MinhaReceita'],
      description:
        'Versão enxuta da consulta de CNPJ: devolve apenas identificação, situação e endereço resumido (~200 bytes contra ~2.9 KB do consolidado). Use esta rota quando só precisa validar existência/situação cadastral e preencher um formulário — o payload menor derruba custo de banda e tempo de parse em cenários de alto volume. Para quadro societário (QSA), enquadramento tributário, CNAEs secundários e histórico, use /api/v1/cadastral/cnpj/{cnpj}.',
      params: [
        {
          name: 'cnpj',
          type: 'string',
          description: 'CNPJ com 14 dígitos numéricos, sem pontuação.',
        },
      ],
      headers: { 'X-Cache': 'HIT' },
      response: {
        cnpj: '33000167000101',
        razaoSocial: 'PETROLEO BRASILEIRO S A PETROBRAS',
        nomeFantasia: 'PETROBRAS - EDISE',
        cnaePrincipal: '600001',
        status: 'ATIVA',
        cep: '20031170',
        uf: 'RJ',
        municipio: 'RIO DE JANEIRO',
      },
    },
    {
      title: 'ISBN (Dados Bibliográficos)',
      method: 'GET',
      path: '/api/v1/isbn/{isbn}',
      strategy: 'Hedged Parallel',
      cache: 'Soft: 90d / Hard: 365d',
      providers: ['BrasilAPI', 'CBL', 'Google Books', 'Open Library'],
      description:
        'Consulta de dados bibliográficos por ISBN-10 ou ISBN-13. Enriquecimento de capas via Open Library e detalhamento local via CBL.',
      params: [
        {
          name: 'isbn',
          type: 'string',
          description: 'ISBN-10 ou ISBN-13 (com ou sem hífens).',
        },
      ],
      requires: {
        env: 'GATEWAY_ISBN_CBL_API_KEY',
        label: 'CBL Key',
        isOptional: true,
      },
      headers: { 'X-Provider': 'BrasilAPI', 'X-Cache': 'HIT' },
      response: {
        isbn: '9788532530803',
        title: 'Harry Potter e a Pedra Filosofal',
        authors: ['J. K. Rowling'],
        publisher: 'Rocco',
        year: 2017,
        page_count: 264,
        cover_url: 'https://covers.openlibrary.org/b/isbn/9788532530803-L.jpg',
        provider: 'BrasilAPI',
      },
    },
    {
      title: 'CNAE (Classificação Econômica)',
      method: 'GET',
      path: '/api/v1/cadastral/cnae/{codigo}',
      strategy: 'Sequential Fallback',
      cache: 'Hard: 30d',
      providers: ['IBGE', 'Local Snapshot'],
      description:
        'Descrição oficial CONCLA para subclasses CNAE. Possui snapshot local de ~1.3k registros para garantir resiliência total.',
      params: [
        {
          name: 'codigo',
          type: 'string',
          description: 'Código CNAE (7 dígitos).',
        },
      ],
      headers: { 'X-Source': 'Local' },
      response: {
        codigo: '6422100',
        descricao: 'Bancos múltiplos, com carteira comercial',
      },
    },
    {
      title: 'IBGE - Estados (UFs)',
      method: 'GET',
      path: '/api/v1/cadastral/ibge/uf',
      strategy: 'Cascata Hierárquica (Oficial → BrasilAPI)',
      cache: 'Soft: 30d / Hard: 365d',
      providers: ['IBGE (Oficial)', 'BrasilAPI'],
      description:
        'Lista as 27 unidades federativas. Prioriza o portal de serviços do IBGE; BrasilAPI entra como fallback automático para garantir disponibilidade em caso de downtime governamental.',
      params: [],
      headers: { 'X-Cache': 'HIT' },
      response: [
        {
          id: 35,
          sigla: 'SP',
          nome: 'São Paulo',
          regiao_sigla: 'SE',
          regiao_nome: 'Sudeste',
          capital: 'São Paulo',
        },
      ],
    },
    {
      title: 'IBGE - Detalhe UF',
      method: 'GET',
      path: '/api/v1/cadastral/ibge/uf/{codeOrSigla}',
      strategy: 'Cascata Hierárquica (Oficial → BrasilAPI)',
      cache: 'Soft: 30d / Hard: 365d',
      providers: ['IBGE (Oficial)', 'BrasilAPI'],
      description:
        'Detalhes de uma UF com estimativa populacional (best-effort). O fallback BrasilAPI já integra a população na resposta principal, evitando round-trips extras.',
      params: [
        {
          name: 'codeOrSigla',
          type: 'string',
          description: 'Sigla (ex: SP) ou código IBGE (ex: 35).',
        },
      ],
      headers: { 'X-Cache': 'HIT' },
      response: {
        id: 35,
        sigla: 'SP',
        nome: 'São Paulo',
        regiao_sigla: 'SE',
        regiao_nome: 'Sudeste',
        capital: 'São Paulo',
        populacao_estimada: 44411238,
        periodo: '2025',
      },
    },
    {
      title: 'IBGE - Municípios (Por UF)',
      method: 'GET',
      path: '/api/v1/cadastral/ibge/uf/{sigla}/municipios',
      strategy: 'Tiered Hedge (Hedge Interno → BrasilAPI Fallback)',
      cache: 'Soft: 30d / Hard: 365d',
      providers: ['IBGE (Oficial)', 'DadosAbertosBR', 'BrasilAPI'],
      description:
        'Hedge em paralelo entre IBGE-Gov e DadosAbertosBR (Tier 1). Caso ambos falhem, dispara fallback sequencial para BrasilAPI (Tier 2).',
      params: [
        {
          name: 'sigla',
          type: 'string',
          description: 'Sigla da UF (2 letras).',
        },
      ],
      headers: { 'X-Cache': 'REVALIDATED', 'X-Hedged-Winner': 'IbgeGov' },
      response: [
        {
          nome: 'SÃO PAULO',
          codigo_ibge: '3550308',
          latitude: -23.5505,
          longitude: -46.6333,
          capital: true,
          siafi: '7107',
          ddd: 11,
          fuso_horario: 'America/Sao_Paulo',
        },
      ],
    },
    {
      title: 'IBGE - Busca Global de Municípios',
      method: 'GET',
      path: '/api/v1/cadastral/ibge/municipios',
      strategy: 'In-Memory Index + Cascata API',
      cache: 'Hard: 365d',
      providers: ['IBGE Base Local', 'IBGE (Oficial)'],
      badges: [
        { label: 'Base Local Indexada (5.5k+ cidades)', tone: 'official' },
      ],
      description:
        'Super-motor de busca de municípios em memória com latência O(1). Permite busca exata pelo código IBGE (7 dígitos) ou busca textual fonética/substring (ignorando acentos e case). O motor utiliza uma base local enriquecida (dataset Kelvins) que complementa os dados oficiais com coordenadas geográficas, códigos SIAFI, DDD e fuso horário. Caso a busca por código falhe localmente, aciona fallback em cascata para a API oficial do IBGE.',
      params: [
        {
          name: 'busca',
          type: 'string',
          description:
            'Termo de busca numérico (código exato) ou texto (substring flexível).',
        },
      ],
      headers: { 'X-Cache': 'HIT', 'X-Source': 'In-Memory-Index' },
      response: [
        {
          nome: 'SÃO PAULO',
          codigo_ibge: '3550308',
          latitude: -23.5505,
          longitude: -46.6333,
          capital: true,
          siafi: '7107',
          ddd: 11,
          fuso_horario: 'America/Sao_Paulo',
        },
      ],
    },
    {
      title: 'CBO - Catálogo de Ocupações',
      method: 'GET',
      path: '/api/v1/cadastral/cbo',
      strategy: 'In-Memory Index',
      cache: 'None (In-Memory)',
      providers: ['MTE (Base Local)'],
      badges: [
        { label: 'Catálogo Oficial MTE (2.5k+ CBOs)', tone: 'official' },
      ],
      description:
        'Motor de busca fonética para a Classificação Brasileira de Ocupações (CBO) servido via índice em memória de alta performance. Varre o catálogo canônico de 6 dígitos instantaneamente filtrando profissões por substring, ignorando casing e acentuação.',
      params: [
        {
          name: 'busca',
          type: 'string',
          description:
            'Parte do título da ocupação (ex: "medico", "operador").',
        },
      ],
      headers: { 'X-Source': 'In-Memory-Index' },
      response: [
        {
          codigo: '225125',
          titulo: 'MÉDICO CLÍNICO',
        },
        {
          codigo: '225124',
          titulo: 'MÉDICO PEDIATRA',
        },
      ],
    },
    {
      title: 'CBO - Detalhe por Código',
      method: 'GET',
      path: '/api/v1/cadastral/cbo/{codigo}',
      strategy: 'O(1) Memory Lookup + Malha Resiliência',
      cache: 'None (In-Memory)',
      providers: ['MTE (Base Local)', 'CNES (Fallback)'],
      badges: [{ label: 'Lookup O(1) Canônico', tone: 'official' }],
      description:
        'Traz o título exato de um CBO com base no código de 6 dígitos. Possui malha de resiliência acionável via integrações do CNES/MTE para códigos não listados no catálogo base de 2.562 ocupações.',
      params: [
        {
          name: 'codigo',
          type: 'string',
          description: 'Código numérico exato de 6 dígitos (ex: 225125).',
        },
      ],
      headers: { 'X-Source': 'In-Memory-Index' },
      response: {
        codigo: '225125',
        titulo: 'MÉDICO CLÍNICO',
      },
    },
    {
      title: 'DDD (ANATEL)',
      method: 'GET',
      path: '/api/v1/cadastral/ddd/{ddd}',
      strategy: 'Cascata Hierárquica (ANATEL → BrasilAPI)',
      cache: 'Soft: 90d / Hard: 365d',
      providers: ['ANATEL (Oficial)', 'BrasilAPI'],
      description:
        'Consulta oficial DDD -> UF e cidades. BrasilAPI atua como rede de proteção caso o snapshot da ANATEL não consiga ser carregado.',
      params: [
        {
          name: 'ddd',
          type: 'string',
          description: 'Código de 2 dígitos (ex: 11).',
        },
      ],
      headers: { 'X-Cache': 'HIT' },
      response: {
        state: 'SP',
        cities: ['SÃO PAULO', 'OSASCO', 'GUARULHOS'],
      },
    },
  ],
  financeiro: [
    {
      title: 'Taxas & Indicadores (Bulk)',
      method: 'GET',
      path: '/api/v1/taxas',
      strategy: 'Hedged Request Parallel Array',
      cache: 'Hard: 1h',
      providers: ['BrasilAPI', 'BCB SGS', 'HG Brasil'],
      description:
        'Retorna a coleção global de taxas disponíveis (CDI, SELIC, IPCA, etc.). O motor executa hedges paralelos por taxa com HedgedExecutor e retorna o array completo. Garantia de paridade com a API legada, mantendo fallback de provedores.',
      params: [],
      headers: { 'X-Cache': 'HIT' },
      response: [
        {
          nome: 'CDI',
          valor: 0.0534,
          dataReferencia: '2026-05-12',
        },
      ],
    },
    {
      title: 'Taxas & Indicadores',
      method: 'GET',
      path: '/api/v1/taxas/{sigla}',
      strategy: 'Hedged Request',
      cache: 'Hard: 1h',
      providers: ['BrasilAPI', 'BCB SGS', 'HG Brasil'],
      description:
        'Indicadores econômicos em tempo real (SELIC, CDI, IPCA, etc).',
      params: [
        { name: 'sigla', type: 'string', description: 'Ex: selic, cdi, ipca.' },
      ],
      headers: { 'X-Cache': 'HIT' },
      response: {
        nome: 'SELIC',
        valor: 10.75,
        fonte: 'Banco Central do Brasil',
      },
    },
    {
      title: 'Bancos (Catálogo)',
      method: 'GET',
      path: '/api/v1/bancos/{codigo}',
      strategy: 'Sequential Fallback',
      cache: 'Hard: 30d',
      providers: ['BrasilAPI', 'Local BACEN Dump'],
      description:
        'Consulta uma instituição financeira pelo código de compensação (COMPE). Para a listagem completa use GET /api/v1/bancos — este caminho aceita apenas um código.',
      params: [
        {
          name: 'codigo',
          type: 'string',
          description:
            'Código COMPE com 3 dígitos, incluindo zeros à esquerda (ex.: 001 para o Banco do Brasil).',
        },
      ],
      headers: { 'X-Cache': 'HIT' },
      response: {
        ispb: '00000000',
        nome: 'BCO DO BRASIL S.A.',
        codigo: '001',
        nomeCompleto: 'Banco do Brasil S.A.',
      },
    },
    {
      title: 'Bancos (Catálogo Completo)',
      method: 'GET',
      path: '/api/v1/bancos',
      strategy: 'Sequential Fallback',
      cache: 'Hard: 30d',
      providers: ['BrasilAPI', 'Local BACEN Dump'],
      description:
        'Retorna o catálogo completo de instituições registradas no BACEN (465 registros) com ISPB, código de compensação e razão social. Cacheado por 30 dias — cadastro bancário muda raramente. Se ambos os provedores caírem, o dump local do BACEN embarcado no jar assume, de modo que esta rota não depende de rede para responder.',
      params: [],
      headers: { 'X-Cache': 'HIT' },
      response: [
        {
          ispb: '00000000',
          nome: 'BCO DO BRASIL S.A.',
          codigo: '001',
          nomeCompleto: 'Banco do Brasil S.A.',
        },
      ],
    },
    {
      title: 'PIX (Participantes)',
      method: 'GET',
      path: '/api/v1/financeiro/pix/participants',
      strategy: 'Cascata Inteligente (BrasilAPI → BCB CSV)',
      cache: 'Refresh-Ahead (6h/24h)',
      providers: ['BrasilAPI', 'BCB (CSV Oficial)'],
      description:
        'Listagem completa de instituições participantes do arranjo PIX. Implementa retry retroativo de até 7 dias para garantir snapshot mesmo em feriados bancários.',
      params: [],
      headers: { 'X-Source': 'BCB', 'X-Cache': 'HIT' },
      response: {
        total: 856,
        data_referencia: '2026-05-09',
        fonte: 'BrasilAPI',
        participantes: [
          {
            ispb: '00000000',
            nome: 'BANCO DO BRASIL S.A.',
            nome_extenso: 'BANCO DO BRASIL S.A.',
            inicio_operacao: '2020-11-03T09:30:00Z',
          },
        ],
      },
    },
    {
      title: 'Câmbio — Catálogo de Moedas PTAX',
      method: 'GET',
      path: '/api/v1/financeiro/cambio/moedas',
      strategy: 'Hedged Request (Catálogo dinâmico BCB)',
      cache: "Hard: 30d (chave 'detail' em ptaxCatalog)",
      providers: ['BCB OLINDA (Oficial)', 'BrasilAPI'],
      badges: [{ label: 'Dados Oficiais BCB (Olinda/PTAX)', tone: 'official' }],
      description:
        'Lista dinâmica de moedas publicadas pelo Banco Central no endpoint OData /odata/Moedas — a mesma fonte canônica que valida pares antes de cotações. Engine de Resiliência: hedge paralelo entre BCB OLINDA direto e BrasilAPI (proxy do mesmo endpoint); o primeiro a responder vence e o perdedor é cancelado para preservar quota. Cache em Redis com TTL de 30 dias absorve qualquer instabilidade transitória sem desync perceptível (o BCB atualiza o catálogo ~1× por ano). Útil para ERPs e dashboards que precisam montar drop-downs de moedas PTAX-elegíveis antes de chamar /cambio/{pares}.',
      params: [],
      headers: {
        'X-Cache': 'HIT',
        'X-Hedged-Winner': 'BCB-OLINDA-Moedas',
        ETag: '"ptax-detail-v1"',
      },
      response: [
        { simbolo: 'USD', nome: 'Dólar dos Estados Unidos', tipoMoeda: 'A' },
        { simbolo: 'EUR', nome: 'Euro', tipoMoeda: 'B' },
        { simbolo: 'GBP', nome: 'Libra Esterlina', tipoMoeda: 'A' },
        { simbolo: 'JPY', nome: 'Iene', tipoMoeda: 'A' },
        { simbolo: 'CHF', nome: 'Franco Suíço', tipoMoeda: 'A' },
        { simbolo: 'CAD', nome: 'Dólar Canadense', tipoMoeda: 'A' },
        { simbolo: 'AUD', nome: 'Dólar Australiano', tipoMoeda: 'B' },
        { simbolo: 'ARS', nome: 'Peso Argentino', tipoMoeda: 'A' },
        { simbolo: 'CNY', nome: 'Yuan Chinês', tipoMoeda: 'A' },
      ],
    },
    {
      title: 'Câmbio (Cotação de Pares)',
      method: 'GET',
      path: '/api/v1/financeiro/cambio/{pares}',
      strategy: 'Tiered Hedge — PTAX → AwesomeAPI',
      cache: 'Hard: 3 min (chave normalizada)',
      providers: ['BrasilAPI (PTAX)', 'BCB Olinda (PTAX)', 'AwesomeAPI'],
      badges: [
        { label: 'Dados Oficiais PTAX (Banco Central)', tone: 'official' },
      ],
      description:
        'Cotações com prioridade para o PTAX oficial do Banco Central (regulatório, fiscal, contábil). Tier 1: hedge entre BrasilAPI e BCB Olinda — vence o primeiro a responder. Tier 2: cascata para AwesomeAPI quando o par não é PTAX-elegível (cripto, cross-currency sem BRL) ou ambos providers oficiais estão indisponíveis. Suporta múltiplos pares separados por vírgula.',
      params: [
        {
          name: 'pares',
          type: 'string',
          description:
            'Ex: USD-BRL,EUR-BRL. PTAX cobre USD, EUR, GBP, JPY, CHF, CAD, AUD, DKK, NOK, SEK, ARS, MXN, TRY, ZAR, CNY, HKD vs BRL. Demais pares caem no AwesomeAPI.',
        },
      ],
      headers: { 'X-Cache': 'MISS', 'X-Tier': 'PTAX' },
      response: [
        {
          moedaOriginal: 'USD',
          moedaDestino: 'BRL',
          valorCompra: 5.4521,
          valorVenda: 5.4527,
          variacao: null,
          dataHoraAtualizacao: '2026-05-09T13:11:01',
        },
      ],
    },
    {
      title: 'Câmbio — PTAX Histórico por Data',
      method: 'GET',
      path: '/api/v1/financeiro/cambio/{moeda}/{data}',
      strategy: 'Cascata Hierárquica (BrasilAPI → BCB OLINDA)',
      cache: 'Hard: 365d (cambioHistorico — fixings são frozen)',
      providers: ['BrasilAPI (PTAX)', 'BCB OLINDA (PTAX Oficial)'],
      badges: [
        { label: 'Dados Oficiais PTAX (Banco Central)', tone: 'official' },
      ],
      description:
        "Devolve o 'Fechamento PTAX' oficial do BCB para uma moeda em uma data EXATA — sem retry retroativo. Para a cotação atual (D-1 com retrocesso automático), use /api/v1/financeiro/cambio/{pares}. Casos de uso típicos: cálculo de Imposto de Renda em operações em moeda estrangeira, conversão de valores em balanço contábil consolidado, auditoria de contratos com cláusula cambial, reemissão retroativa de NF-e que exige a PTAX da data efetiva da operação. Engine de Resiliência: cascata BrasilAPI → BCB OLINDA (deliberada, NÃO hedge — para distinguir 404 de 503). Três desfechos possíveis: (1) 200 com o boletim quando algum provider resolve; (2) 404 determinístico quando AMBOS confirmam que NÃO houve publicação na data (fim de semana, feriado bancário, data anterior ao início da PTAX para a moeda); (3) 503 quando pelo menos um provider está fora e a confirmação determinística é impossível. Cache hard-TTL 365d porque fixings antigos são, por definição, imutáveis — relatórios mensais/trimestrais batem o Redis e zero o upstream.",
      params: [
        {
          name: 'moeda',
          type: 'string',
          description:
            'Código ISO 3-4 letras em UPPERCASE (USD, EUR, GBP, JPY etc.). Deve constar em /cambio/moedas.',
        },
        {
          name: 'data',
          type: 'string',
          description:
            'Data ISO yyyy-MM-dd. Deve ser data passada — futuro não é suportado pelo BCB.',
        },
      ],
      headers: {
        'X-Cache': 'HIT',
        'X-Source': 'BrasilAPI-PTAX',
        ETag: '"ptax-USD-2024-05-10"',
      },
      response: {
        moedaOriginal: 'USD',
        moedaDestino: 'BRL',
        valorCompra: 5.1234,
        valorVenda: 5.124,
        variacao: null,
        dataHoraAtualizacao: '2024-05-10T13:11:01',
      },
    },
    {
      title: 'Boletos (Parser)',
      method: 'GET',
      path: '/api/v1/financeiro/boletos/parse',
      strategy: 'In-Memory Parser',
      cache: 'None',
      providers: ['Deterministic Algorithm'],
      description:
        'Validação de linha digitável FEBRABAN. Identifica banco, valor e vencimento instantaneamente.',
      params: [
        {
          name: 'linha',
          type: 'string',
          description: 'Linha digitável ou código de barras.',
        },
      ],
      headers: { 'Content-Type': 'application/json' },
      response: {
        banco: '237',
        valor: 260.35,
        vencimento: '2024-05-10',
        tipo: 'BANCARIO',
      },
    },
    {
      title: 'CVM - Corretoras',
      method: 'GET',
      path: '/api/v1/financeiro/cvm/corretoras',
      strategy: 'Cascata Hierárquica (CVM → BrasilAPI)',
      cache: 'Soft: 7d / Hard: 30d',
      providers: ['CVM (Oficial)', 'BrasilAPI'],
      description:
        'Listagem de corretoras autorizadas. BrasilAPI provê fallback granular tanto para listagem total quanto para busca por CNPJ.',
      params: [],
      headers: { 'X-Cache': 'HIT', 'X-Snapshot-Date': '2026-05-01' },
      response: [
        {
          cnpj: '76621457000185',
          nome_social: 'XP INVESTIMENTOS CCTVM S.A.',
          nome_comercial: 'XP INVESTIMENTOS',
          status: 'EM FUNCIONAMENTO NORMAL',
          email: 'exemplo@xp.com.br',
          telefone: '1199999999',
          cep: '04583110',
          uf: 'SP',
          municipio: 'SAO PAULO',
          codigo_cvm: '00308',
        },
      ],
    },
    {
      title: 'CVM - Corretoras (Lookup)',
      method: 'GET',
      path: '/api/v1/financeiro/cvm/corretoras/{cnpj}',
      strategy: 'O(1) Memory Lookup',
      cache: 'Soft: 7d / Hard: 30d',
      providers: ['CVM (Dump Intermediários)'],
      description:
        'Busca detalhada de uma corretora por CNPJ. Resposta instantânea via lookup em mapa pré-carregado.',
      params: [
        {
          name: 'cnpj',
          type: 'string',
          description: 'CNPJ da corretora (com ou sem máscara).',
        },
      ],
      headers: { 'X-Cache': 'HIT' },
      response: {
        cnpj: '76621457000185',
        nome_social: 'XP INVESTIMENTOS CCTVM S.A.',
        nome_comercial: 'XP INVESTIMENTOS',
        status: 'EM FUNCIONAMENTO NORMAL',
        codigo_cvm: '00308',
      },
    },
    {
      title: 'CVM - Fundos',
      method: 'GET',
      path: '/api/v1/financeiro/cvm/fundos',
      strategy: 'Cascata Hierárquica (CVM → BrasilAPI)',
      cache: 'Soft: 7d / Hard: 30d',
      providers: ['CVM (Oficial)', 'BrasilAPI'],
      description:
        'Cadastro de fundos CVM. Paginação robusta em memória no Tier 1; Fallback para API paginada da BrasilAPI no Tier 2.',
      params: [
        { name: 'page', type: 'number', description: 'Página (1-based).' },
        { name: 'size', type: 'number', description: 'Tamanho (máx 200).' },
      ],
      headers: { 'X-Cache': 'HIT' },
      response: {
        totalRecords: 29850,
        page: 1,
        size: 10,
        data: [
          {
            cnpj: '00000000000000',
            denominacao_social: 'FUNDO DE INVESTIMENTO EXEMPLO',
            tipo_fundo: 'FI',
            situacao: 'EM FUNCIONAMENTO NORMAL',
          },
        ],
      },
    },
    {
      title: 'CVM - Fundos (Detalhe)',
      method: 'GET',
      path: '/api/v1/financeiro/cvm/fundos/{cnpj}',
      strategy: 'O(1) Memory Lookup',
      cache: 'Soft: 7d / Hard: 30d',
      providers: ['CVM (Dump FI)'],
      description:
        'Dossiê completo de um fundo com ~40 campos oficiais da CVM (gestão, custódia, taxas, patrimônio).',
      params: [{ name: 'cnpj', type: 'string', description: 'CNPJ do fundo.' }],
      headers: { 'X-Cache': 'HIT' },
      response: {
        cnpj: '00000000000000',
        denominacao_social: 'FUNDO DE INVESTIMENTO EXEMPLO',
        tipo_fundo: 'FI',
        classe: 'Fundo de Ações',
        patrimonio_liquido: '150000000.00',
        administrador: 'BANCO EXEMPLO S.A.',
      },
    },
    {
      title: 'B3 - Tickers (Ações)',
      method: 'GET',
      path: '/api/v1/financeiro/b3/acoes',
      strategy: 'Cascata Hierárquica (B3 → BrasilAPI)',
      cache: 'Soft: 7d / Hard: 30d',
      providers: ['B3 (Oficial)', 'BrasilAPI'],
      description:
        'Listagem completa de ações. BrasilAPI entra como redundância caso o sistema oficial de listados da B3 fique instável.',
      params: [],
      headers: { 'X-Cache': 'HIT', 'X-Latency': '<5ms' },
      response: [
        {
          code_CVM: '01023',
          issuing_company: 'PETR',
          company_name: 'PETROLEO BRASILEIRO S.A. PETROBRAS',
          trading_name: 'PETROBRAS',
          cnpj: '33000167000101',
          status: 'LISTED',
          type: 'ACOES',
        },
      ],
    },
    {
      title: 'B3 - Tickers (Fundos)',
      method: 'GET',
      path: '/api/v1/financeiro/b3/fundos/{tipo}',
      strategy: 'Cascata Hierárquica (B3 → BrasilAPI)',
      cache: 'Soft: 7d / Hard: 30d',
      providers: ['B3 (Oficial)', 'BrasilAPI'],
      description:
        'Listagem de fundos B3 (FII, FIA, etc). Fallback automático para BrasilAPI em caso de falha na agregação paralela.',
      params: [
        {
          name: 'tipo',
          type: 'string',
          description: 'FII, FIAGRO-FII, FIA, etc.',
        },
      ],
      headers: { 'X-Cache': 'HIT' },
      response: [
        {
          id: 12345,
          type_name: 'Fundo de Investimento Imobiliário',
          acronym: 'MXRF11',
          fund_name: 'MAXI RENDA FII',
          trading_name: 'MAXI RENDA',
        },
      ],
    },
  ],
  veicular: [
    {
      title: 'TCO de Entrada — Custos Estaduais (IPVA + Detran)',
      method: 'GET',
      path: '/api/v1/veicular/precificacao/{fipeCode}/custos-entrada',
      strategy: 'Cross-Domain (FIPE × Fiscal Estadual)',
      cache: 'Hard: 30d · Soft: 15d (RefreshAhead)',
      requires: {
        env: 'GATEWAY_FLARESOLVERR_URL',
        label: 'Sidecar Required',
      },
      providers: [
        'FIPE (Oficial)',
        'BrasilAPI',
        'Parallelum',
        'Motor de Alíquotas (in-memory)',
      ],
      badges: [{ label: 'Cross-Domain Engine', tone: 'info' }],
      description:
        'Inteligência financeira cross-domain: cruza o domínio Veicular (precificação FIPE) com o domínio Fiscal/Cadastral estadual para entregar o "Custo Total de Entrada" (TCO) de um veículo — quanto o comprador realmente desembolsa para colocar o carro na garagem, além do preço de tabela. **Motor de Alíquotas em Memória:** o mapeamento canônico das alíquotas oficiais de IPVA por UF para veículos de passeio (ex: SP/RJ/MG = 4%, PR = 3%, SC = 2%) e a estimativa média da Taxa de Transferência de Propriedade do Detran local vivem num snapshot estático otimizado (`data/ipva_aliquotas_uf.json`), carregado em HashMap no startup. Lookup roda em <1µs, zero round-trip de rede, zero modo-de-falha — atualizar a malha fiscal é uma operação de uma linha auditável no git. Estratégia ideal para implantação self-host: nenhuma Secretaria da Fazenda estadual expõe API REST unificada, e as alíquotas só viram uma vez ao ano (lei orçamentária estadual). **Malha de Fallback:** se a busca referenciar uma UF não mapeada na base canônica, o sistema aplica um fallback resiliente com a alíquota modal nacional (3%) e sinaliza a aproximação no DTO via `fallbackAplicado: true` — a resposta nunca quebra. **Motor de Cálculo Financeiro:** consome o valor exato da Tabela FIPE (cascata FIPE-Oficial → BrasilAPI → Parallelum), multiplica pela alíquota mapeada da UF para cravar a `estimativaIpvaAnual`, e soma a `taxaTransferenciaEstimada` do Detran para fechar o `custoTotalEntrada`. Toda aritmética em BigDecimal com RoundingMode.HALF_UP e escala 2 — simulações de compra e crédito não toleram o drift de precisão de ponto flutuante. Decomposição: `estimativaIpvaAnual = valorFipe × alíquota` e `custoTotalEntrada = estimativaIpvaAnual + taxaTransferencia`. **Cache:** RefreshAheadCache com hard-TTL de 30 dias e soft-TTL de 15 dias sobre chave composta `fipeCode + uf + anoModelo` — alíquotas estaduais e taxas de Detran viram apenas anualmente, garantindo altíssima performance sem recálculo no hot path. Casos de uso: simuladores de financiamento veicular, marketplaces de carros, comparativos de custo de propriedade entre estados.',
      params: [
        {
          name: 'fipeCode',
          type: 'string',
          description: 'Código FIPE no formato 000000-0.',
        },
        {
          name: 'uf',
          type: 'string (query)',
          description:
            'Sigla da UF (2 letras) que define a alíquota de IPVA e a taxa de transferência aplicadas. Ex: SP, RJ, MG.',
        },
        {
          name: 'anoModelo',
          type: 'number (query, opcional)',
          description:
            "Ano modelo (4 dígitos) ou '32000' (Zero KM). Se omitido, o serviço elege automaticamente o ano-modelo mais recente do histórico FIPE do código.",
        },
      ],
      headers: {
        'X-Cache': 'HIT',
        'X-Cache-TTL': '30d',
        'X-Engine': 'tco-cross-domain',
        'Content-Type': 'application/json',
      },
      response: {
        codigoFipe: '005340-0',
        marca: 'Volkswagen',
        modelo: 'Cross UP! TSI 1.0 12V Total Flex',
        anoModelo: 2018,
        mesReferenciaFipe: 'maio de 2026',
        valorFipe: 100000.0,
        ufBase: 'SP',
        aliquotaIpvaAplicada: 0.04,
        estimativaIpvaAnual: 4000.0,
        taxaTransferenciaEstimada: 231.89,
        custoTotalEntrada: 4231.89,
        fallbackAplicado: false,
      },
    },
    {
      title: 'FIPE - Todas as Marcas',
      method: 'GET',
      path: '/api/v1/fipe/marcas',
      strategy: 'Sequential Fallback',
      cache: 'Hard: 15d',
      providers: ['FIPE (Oficial)', 'BrasilAPI'],
      description:
        'Catálogo consolidado de marcas/montadoras de todos os tipos de veículo (carros, motos e caminhões) em um único array ordenado numericamente.',
      params: [],
      headers: { 'X-Cache': 'HIT' },
      response: [
        {
          nome: 'Acura',
          valor: '1',
        },
      ],
    },
    {
      title: 'FIPE - Histórico Anual',
      method: 'GET',
      path: '/api/v1/fipe/preco/historico/{codigoFipe}',
      strategy: 'Cascata (BrasilAPI Primária)',
      cache: 'Hard: 15d',
      providers: ['BrasilAPI'],
      description:
        'Histórico completo de preços, retornando todas as combinações de ano-modelo e tipo de combustível presentes na tabela atual para o código selecionado.',
      params: [
        {
          name: 'codigoFipe',
          type: 'string',
          description: 'Código FIPE no formato 000000-0',
        },
      ],
      headers: { 'X-Cache': 'HIT' },
      response: [
        {
          valor: 'R$ 45.900,00',
          marca: 'Fiat',
          modelo: 'Palio 1.0',
          anoModelo: 2011,
          combustivel: 'Gasolina',
          codigoFipe: '001146-0',
          mesReferencia: 'maio de 2026',
          tipoVeiculo: 1,
          siglaCombustivel: 'G',
          dataConsulta: 'terça-feira, 12 de maio de 2026',
        },
      ],
    },
    {
      title: 'Placa (Identificação)',
      method: 'GET',
      path: '/api/v1/placa/{placa}',
      strategy: 'Sequential Fallback',
      cache: 'Hard: 365d',
      requires: {
        env: 'GATEWAY_PLACA_KEPLACA_TOKEN',
        label: 'Fallback Token Opcional',
      },
      providers: ['WDApi', 'Keplaca'],
      description:
        'Identificação de veículo por placa. Mascara chassi automaticamente para conformidade LGPD. O token Keplaca é usado como redundância de alta disponibilidade.',
      params: [
        {
          name: 'placa',
          type: 'string',
          description: 'Placa Antiga ou Mercosul.',
        },
      ],
      headers: { 'X-Privacy': 'Masked' },
      response: {
        placa: 'ABC1D23',
        marca: 'VOLKSWAGEN',
        modelo: 'GOL 1.0 FLEX',
        anoModelo: 2011,
        chassi: '***3456',
        uf: 'SP',
      },
    },
    {
      title: 'FIPE - Preço Médio',
      method: 'GET',
      path: '/api/v1/fipe/preco/{codigo}/{ano}',
      strategy: 'Cascata (FIPE-Oficial → BrasilAPI → Parallelum)',
      cache: 'Hard: 15d',
      requires: { env: 'GATEWAY_FLARESOLVERR_URL', label: 'Sidecar Required' },
      providers: ['FIPE (Oficial)', 'BrasilAPI', 'Parallelum'],
      description:
        'Preço médio FIPE para um veículo e ano específico. Implementa cascata tripla: consulta direta no site oficial via sidecar (FlareSolverr), fallback para BrasilAPI e redundância final na Parallelum.',
      params: [
        {
          name: 'codigo',
          type: 'string',
          description: 'Código FIPE (000000-0).',
        },
        {
          name: 'ano',
          type: 'string',
          description: "Ano modelo ou '32000' (Zero KM).",
        },
      ],
      headers: { 'X-Cache': 'HIT' },
      response: {
        valor: 'R$ 45.900,00',
        marca: 'Fiat',
        modelo: 'Palio 1.0',
        combustivel: 'Gasolina',
      },
    },
    {
      title: 'FIPE - Marcas',
      method: 'GET',
      path: '/api/v1/fipe/marcas/{tipo}',
      strategy: 'Sequential Fallback',
      cache: 'Hard: 15d',
      providers: ['FIPE (Oficial)', 'BrasilAPI'],
      description:
        'Lista montadoras por tipo (carros, motos, caminhoes). Permite filtrar por tabelaReferencia para histórico.',
      params: [
        {
          name: 'tipo',
          type: 'string',
          description: 'carros, motos ou caminhoes.',
        },
        { name: 'tabelaReferencia', type: 'number', description: 'Opcional.' },
      ],
      headers: { 'X-Source': 'Fipe-Oficial' },
      response: [
        {
          nome: 'VW - VolksWagen',
          valor: '59',
        },
      ],
    },
    {
      title: 'FIPE - Veículos',
      method: 'GET',
      path: '/api/v1/fipe/veiculos/{tipo}/{codigoMarca}',
      strategy: 'Sequential Fallback',
      cache: 'Hard: 15d',
      providers: ['FIPE (Oficial)', 'BrasilAPI'],
      description:
        'Lista modelos de uma marca específica. O campo {valor} (ID interno) é omitido no fallback BrasilAPI.',
      params: [
        { name: 'tipo', type: 'string', description: 'Tipo de veículo.' },
        {
          name: 'codigoMarca',
          type: 'string',
          description: 'ID da marca (ex: 59).',
        },
      ],
      headers: { 'X-Source': 'Fipe-Oficial' },
      response: [
        {
          modelo: 'Gol 1.0 Total Flex 4p',
          valor: '8888',
        },
      ],
    },
    {
      title: 'FIPE - Tabelas',
      method: 'GET',
      path: '/api/v1/fipe/tabelas',
      strategy: 'Sequential Fallback',
      cache: 'Hard: 30d',
      providers: ['FIPE (Oficial)', 'BrasilAPI'],
      description:
        'Lista todas as tabelas de referência publicadas pela FIPE (mensal), mais recente primeiro.',
      params: [],
      headers: { 'X-Cache': 'HIT' },
      response: [
        {
          codigo: 333,
          mes: 'maio/2026',
        },
      ],
    },
    {
      title: 'Avaliação (Market Score)',
      method: 'GET',
      path: '/api/v1/avaliacao/placa/{placa}?uf={uf}&cidade={cidade}',
      strategy:
        'Tríade Automotiva 4× — FIPE + Fan-out OLX/MobiAuto/Webmotors/MercadoLivre + Motor Estatístico Anti-Outlier + KBB Lojista',
      cache:
        'Hard: 24h (mercado) — isolado por uf/cidade · KBB: Soft 7d / Hard 10d (RAC)',
      providers: [
        'WDApi',
        'OLX',
        'MobiAuto',
        'Webmotors',
        'MercadoLivre',
        'KBB',
      ],
      badges: [
        { label: 'Estatística Anti-Outlier (MAD/IQR)', tone: 'official' },
        { label: 'Fan-out 4 marketplaces · Hard timeout 12s', tone: 'info' },
      ],
      description:
        'Dossiê completo cruzando seis fontes em uma única chamada: identificação por Placa (cascata WDApi → Keplaca → PlacaFipe), referência **FIPE** (cascata FIPE-Oficial → BrasilAPI → Parallelum), **Mercado real regionalizado** (scraping paralelo em **4 marketplaces** — OLX, MobiAuto, Webmotors e Mercado Livre — com recorte uf/cidade) e **Avaliação Técnica KBB** (bandas Lojista vs. Particular extraídas do portal kbb.com.br via FlareSolverr). **Engine de Resiliência:** o orquestrador dispara FIPE, fan-out de mercado e KBB concorrentemente em Virtual Threads (Project Loom / JEP 444); cada scraper tem hard timeout estrito (12s) e Circuit Breaker isolado — quando Webmotors trava atrás do Cloudflare ou MercadoLivre lentifica sob carga, o orquestrador apenas ignora o resultado e entrega HTTP 200 com a média limpa dos sobreviventes (regra de Fail-Soft). **Estatística Anti-Outlier (Data Science no Java):** a amostra agregada NÃO é mais uma média burra. O `EstatisticaVeicularService` aplica o algoritmo robusto **MAD (Median Absolute Deviation)** — calcula a mediana, deriva σ̂ = 1.4826 × MAD e descarta toda amostra fora da banda [mediana − 3σ̂, mediana + 3σ̂]. Em populares com preço-âncora colapsado (MAD = 0), cai para o **filtro de Tukey via IQR** (Q1 − 1.5·IQR, Q3 + 1.5·IQR); quando ambos colapsam, aplica heurística ±30% sobre a mediana. **Para o lojista:** anúncios 30% mais baratos que a mediana (provável golpe — fraude, sinistro não declarado) e 30% mais caros (fora da realidade — preço de catálogo, falha de digitação) são automaticamente expurgados antes do cálculo de `precoMedioAjustado`. O número entregue é estatisticamente blindado contra envenenamento de amostra. **Memória de cálculo exposta:** o bloco `estatisticaAntiOutlier` carrega mediana original/ajustada, desvio padrão antes/depois, limites inferior/superior, quantidade de amostras descartadas e coeficiente de variação — auditoria total para o consumidor da API. **Volumetria por fonte:** o array `fontesConsultadas` detalha quantos anúncios cada marketplace contribuiu para a amostra, status de coleta (OK/VAZIO/FALHA/TIMEOUT) e quantos outliers cada fonte aportou ao expurgo. **KBB embutido:** o campo `avaliacaoKbb` traz precoTrocaLojista e precoParticular coletados em paralelo. **Roteamento geográfico:** uf/cidade regionalizam a raspagem; cada marketplace reescreve a URL alvo no seu próprio padrão (OLX subdomínio de estado, MobiAuto query params, Webmotors estadoCidade=, MercadoLivre PriceRange/ESTADO). Sem uf, busca nacional. **Indisponibilidade graciosa:** quando KBB não tem mapeamento, o DTO chega com `disponivel: false` e mensagem explicativa — nunca 500.',
      params: [
        { name: 'placa', type: 'string', description: 'Placa do veículo.' },
        {
          name: 'codigoFipe',
          type: 'string',
          description: 'Opcional para score preciso.',
        },
        {
          name: 'uf',
          type: 'string (query, opcional)',
          description:
            'Sigla de 2 letras (ex: SP, AM). Regionaliza a raspagem e compõe a chave de cache — estados distintos nunca compartilham amostra (anti-envenenamento de cache).',
        },
        {
          name: 'cidade',
          type: 'string (query, opcional)',
          description:
            'Estreita a amostragem dentro da UF. Só aplicada quando uf também é informada; entra na chave de cache junto da uf.',
        },
      ],
      headers: {
        'X-Scraper-Status': 'Degraded',
        'X-Kbb-Disponivel': 'true',
        'X-Kbb-Cache': 'HIT-soft',
        ETag: '"043477f8e15f9b9748be498440f08bc08"',
        'Cache-Key': 'avaliacao::{placa}::{uf}::{cidade}',
      },
      response: {
        dadosVeiculo: { placa: 'ABC1234', modelo: 'GOL' },
        referenciaFipe: { preco: 25000 },
        mercado: {
          precoMedio: 25840.55,
          precoMedioAjustado: 24812.4,
          menorPreco: 21900,
          maiorPreco: 27500,
          quantidadeAnunciosEncontrados: 73,
          amostrasDescartadas: 6,
          uf: 'SP',
          cidade: 'Campinas',
          precoMedioRegional: 24812.4,
          detalhesAmostragem: {
            escopoBusca: 'REGIONAL:SP/Campinas',
            volumeAnunciosLocais: 67,
            marketplacesConsultados: 4,
            marketplacesComRetorno: 4,
          },
          estatisticaAntiOutlier: {
            algoritmo: 'MAD',
            medianaOriginal: 24990.0,
            medianaAjustada: 24850.0,
            desvioPadraoOriginal: 4218.92,
            desvioPadraoAjustado: 1612.04,
            limiteInferior: 19400.0,
            limiteSuperior: 30580.0,
            amostrasDescartadas: 6,
            amostrasConsideradas: 67,
            coeficienteVariacao: 0.064962,
          },
          fontesConsultadas: [
            {
              fonte: 'OLX',
              statusColeta: 'OK',
              anunciosColetados: 23,
              outliersDescartados: 2,
              linkReferencia:
                'https://sp.olx.com.br/autos-e-pecas/carros-vans-e-utilitarios/volkswagen/gol/ano-2015?q=Campinas',
            },
            {
              fonte: 'MobiAuto',
              statusColeta: 'OK',
              anunciosColetados: 14,
              outliersDescartados: 1,
              linkReferencia:
                'https://www.mobiauto.com.br/comprar/volkswagen/gol/2015?estado=sp&cidade=Campinas',
            },
            {
              fonte: 'Webmotors',
              statusColeta: 'OK',
              anunciosColetados: 18,
              outliersDescartados: 1,
              linkReferencia:
                'https://www.webmotors.com.br/carros/estoque/volkswagen/gol?anoDe=2015&anoAte=2015&estadoCidade=SP+CAMPINAS',
            },
            {
              fonte: 'MercadoLivre',
              statusColeta: 'OK',
              anunciosColetados: 18,
              outliersDescartados: 2,
              linkReferencia:
                'https://carros.mercadolivre.com.br/volkswagen/gol/ano-2015/_PriceRange_0-9999999*ESTADO_sp',
            },
          ],
          linksReferencia: [
            'https://sp.olx.com.br/autos-e-pecas/carros-vans-e-utilitarios/volkswagen/gol/ano-2015?q=Campinas',
            'https://www.mobiauto.com.br/comprar/volkswagen/gol/2015?estado=sp&cidade=Campinas',
            'https://www.webmotors.com.br/carros/estoque/volkswagen/gol?anoDe=2015&anoAte=2015&estadoCidade=SP+CAMPINAS',
            'https://carros.mercadolivre.com.br/volkswagen/gol/ano-2015/_PriceRange_0-9999999*ESTADO_sp',
          ],
        },
        scoreAvaliacao: 'Em linha com a FIPE',
        avaliacaoKbb: {
          fipeCodeReferencia: '005340-0',
          precoTrocaLojista: { minimo: 22150.0, maximo: 23900.0 },
          precoParticular: { minimo: 25450.5, maximo: 27300.75 },
          variacaoConservacao: { excelente: 1.0, bom: 0.95, regular: 0.87 },
          quilometragemBaseEstimada: 150000,
          disponivel: true,
          urlReferencia:
            'https://kbb.com.br/se/2015/carro/volkswagen/gol/1-0-flex/3217/preco-de-particular/',
          mensagem: '',
        },
      },
    },
    {
      title: 'Avaliação Técnica KBB (Lojista vs. Particular)',
      method: 'GET',
      path: '/api/v1/avaliacao/manual?marca={marca}&modelo={modelo}&ano={ano}&codigoFipe={codigoFipe}',
      strategy:
        'Parse JSON Next.js (vehiclePrices) + Fan-out de Canais + RefreshAheadCache',
      cache: 'Soft: 7d / Hard: 10d (RAC kbbAvaliacao)',
      providers: [
        'KBB (FlareSolverr + Jsoup + Next.js __next_f flight parser)',
      ],
      badges: [
        { label: 'Engine Forense KBB', tone: 'official' },
        {
          label: 'Auto-Discovery & Dynamic Mapping (FIPE → KBB)',
          tone: 'official',
        },
        { label: 'Fan-out de Canais em Virtual Threads', tone: 'info' },
      ],
      description:
        'Avaliação Técnica granular do portal **Kelley Blue Book Brasil** (kbb.com.br), extraída em tempo real via FlareSolverr — o sidecar resolve o desafio Cloudflare com Chromium headless e devolve o HTML pós-resolução, a partir daí o parse é Jsoup puro. **Auto-Discovery & Dynamic Mapping (FIPE → KBB):** a API exige apenas o **código FIPE + ano** para encontrar qualquer carro — o `KbbDiscoveryService` traduz dinamicamente o par `(codigoFipe, anoModelo)` no trio canônico `(slugMarca, slugModelo, slugVersao, KbbId)` que o portal exige. **Estratégia híbrida em 3 níveis:** (1) **L1 — Índice em memória (ConcurrentMap, O(1))** consolidando SEED + RUNTIME + DYNAMIC, consultado primeiro em microssegundos; (2) **L2 — SEED em `classpath:data/fipe_kbb_map.json`**, curadoria do operador versionada no git, garante warm start sem I/O; (3) **L3 — Dynamic Discovery via FlareSolverr+Jsoup**, simula a navegação do usuário no portal KBB — bate primeiro em `/sp/marcas/{marca}/` para resolver `(modelo → categoria)`, depois em `/sp/marcas/{marca}/{categoria}/{modelo}/{ano}/` para extrair o href canônico contendo `KbbId` + slug da versão. Cada descoberta DYNAMIC é serializada em `tmp/kbb-discovery-cache.json` para warm restart e auditoria forense. A próxima requisição para o mesmo `{fipe,ano}` resolve em **<1µs** direto do L1. **Estrutura do KBB:** o portal é uma aplicação Next.js (App Router); os preços não são renderizados como texto BRL no DOM — vivem em um blob JSON embutido em scripts `self.__next_f.push([...])` que o cliente hidrata progressivamente. O campo central é `vehiclePrices` com `KbbId`, `priceType`, `suggestedPrice`, `kbbPrice`, `priceRangeStart`, `priceRangeEnd`. **Fan-out de canais:** o KBB serve cada canal (preço de loja, troca, particular) numa URL distinta, cada uma carregando apenas o seu próprio canal. O client dispara as duas URLs alvo (`/preco-de-troca/` + `/preco-de-particular/`) em paralelo dentro de um VirtualThreadPerTaskExecutor interno — wall-time tracks `max(troca, particular)`, não a soma. **Delta financeiro Lojista vs. Particular:** o consumidor recebe ambas faixas min/max para decidir o canal de liquidação. O spread entre `precoParticular.maximo` e `precoTrocaLojista.maximo` é exatamente o valor que o vendedor captura optando por venda direta entre PFs ao invés de aceitar uma proposta de troca em concessionária — informação central que essa rota existe para expor. **Multiplicadores por conservação:** o KBB aplica os fatores EXCELENTE/BOM/REGULAR client-side sobre `suggestedPrice`; o gateway materializa os valores padrão KBB (1.00/0.95/0.87) configuráveis via env para casos onde a empresa adote política diferente. **Indisponibilidade graciosa (Fail-Soft):** quando o Discovery não localiza rota canônica nem em L1 nem na busca dinâmica, o DTO chega com `disponivel: false`, `precoTrocaLojista`/`precoParticular` `null` e `mensagem` explicativa — nunca 500. O Circuit Breaker `kbbScraperCB` é isolado dos scrapers de marketplace porque compartilha o mesmo FlareSolverr da FIPE-Oficial: uma onda de bloqueio Cloudflare degrada o KBB primeiro, manter o CB próprio evita poluir a saúde percebida da FIPE. **Cache duplo:** Discovery Layer (L1 in-memory + persist file) trabalha em conjunto com o RefreshAheadCache do envelope (`kbb::{codigoFipe}::{anoModelo}` — soft-TTL 7d dispara refresh em background, hard-TTL 10d absorve o ciclo semanal de atualização da tabela KBB) — o primeiro elimina a re-descoberta do slug+id, o segundo elimina a re-raspagem dos preços. Casos de uso: precificação de anúncios em portais classificados, calibração de oferta de troca em concessionárias, motor de avaliação para seguradoras de garantia estendida.',
      params: [
        {
          name: 'marca',
          type: 'string',
          description:
            'Marca livre — slugificada para compor a URL alvo (ex: "Volkswagen" → "volkswagen").',
        },
        {
          name: 'modelo',
          type: 'string',
          description:
            'Modelo / versão — slugificado para compor a URL alvo (ex: "Gol 1.0 Flex" → "gol-1-0-flex").',
        },
        {
          name: 'ano',
          type: 'integer',
          description:
            'Ano modelo (4 dígitos). Usado para construir a URL e calcular a quilometragem-base estimada (15.000 km × idade quando o portal não publica explicitamente).',
        },
        {
          name: 'codigoFipe',
          type: 'string',
          description:
            'Código FIPE no padrão `000000-0`. Obrigatório para a Avaliação KBB — usado como chave de cache RAC; quando ausente, o DTO chega com `disponivel: false` e mensagem explicativa.',
        },
      ],
      headers: {
        'X-Kbb-Disponivel': 'true',
        'X-Kbb-Canal-Troca': 'priceType=2',
        'X-Kbb-Canal-Particular': 'priceType=4',
        'X-Kbb-Cache': 'HIT-soft',
        'X-Kbb-Cache-Key': 'kbb::005340-0::2011',
        'X-Kbb-Spread-Particular-Lojista': 'R$ 6.292,43',
        'X-Cb-Status': 'CLOSED',
        ETag: '"kbb-005340-0-2011-v3"',
      },
      response: {
        fipeCodeReferencia: '005340-0',
        precoTrocaLojista: {
          minimo: 29379.83,
          maximo: 32970.31,
        },
        precoParticular: {
          minimo: 36531.86,
          maximo: 39262.74,
        },
        variacaoConservacao: {
          EXCELENTE: 1.0,
          BOM: 0.95,
          REGULAR: 0.87,
        },
        quilometragemBaseEstimada: 160485,
        disponivel: true,
        urlReferencia:
          'https://kbb.com.br/se/2011/picape/volkswagen/saveiro/ce-g5-1-6-8v-flex/1294/preco-de-particular/',
        mensagem: '',
      },
    },
    {
      title: 'Auto-Discovery KBB (Mapeamento FIPE → Slug + KbbId)',
      method: 'GET',
      path: '/api/v1/avaliacao/kbb-discovery?codigoFipe={codigoFipe}&ano={ano}&marca={marca}&modelo={modelo}',
      strategy:
        'Discovery Layer híbrido 3-níveis (L1 in-memory → L2 SEED classpath → L3 FlareSolverr+Jsoup) + Persist-on-Discovery',
      cache:
        'L1: ConcurrentMap in-process (lookup O(1) <1µs) + L2 SEED versionado no git + L3 persist em tmp/kbb-discovery-cache.json',
      providers: [
        'KbbDiscoveryService (FlareSolverr + Jsoup) — navega /sp/marcas/{marca}/ e /sp/marcas/{marca}/{categoria}/{modelo}/{ano}/',
      ],
      badges: [
        { label: 'Discovery Layer · FIPE-Only Input', tone: 'official' },
        { label: 'Persist-on-Discovery (Warm Restart)', tone: 'info' },
      ],
      description:
        'Endpoint de **auditoria do mapeamento dinâmico FIPE → KBB**. Resolve a rota canônica `(slugMarca, slugModelo, slugVersao, KbbId)` que o portal `kbb.com.br` exige para servir o blob `vehiclePrices` — sem disparar a raspagem completa dos preços, ideal para validar a cobertura do catálogo antes de invocar `/api/v1/avaliacao/manual`. **Estratégia em cascata (3-níveis):** (1) **L1 — Índice em memória**: `ConcurrentMap` keyed por `{fipeCode}::{anoModelo}`, consolida rotas SEED (pré-carregadas do classpath), RUNTIME (re-hidratadas do arquivo `tmp/kbb-discovery-cache.json` no boot) e DYNAMIC (descobertas em runtime). Lookup em **<1µs**. (2) **L2 — SEED estático** em `src/main/resources/data/fipe_kbb_map.json`: lista curada por operador, versionada no git, garante warm start sem nenhum I/O — os FIPEs mais populares já saem mapeados do build. (3) **L3 — Dynamic Discovery via FlareSolverr + Jsoup**: quando L1 não tem a entrada, o serviço simula a navegação humana no portal KBB: bate primeiro em `https://kbb.com.br/sp/marcas/{slugMarca}/` para coletar todos os pares `(modelo → categoria)` publicados; em seguida em `https://kbb.com.br/sp/marcas/{slugMarca}/{categoria}/{slugModelo}/{ano}/` para raspar todos os links no formato `/sp/{ano}/{categoria}/{marca}/{modelo}/{versao}/{kbbId}/preco-de-loja/` — o primeiro match vira a rota canônica. O match de modelo é fuzzy (slug exato → prefixo → substring) para tolerar variações de nomenclatura no input. **Persist-on-Discovery:** toda descoberta DYNAMIC bem-sucedida é serializada de volta para `tmp/kbb-discovery-cache.json` (configurável via `gateway.avaliacao.kbb.discovery.persist-file`); no próximo boot, essas rotas são re-hidratadas com `source=RUNTIME` antes de qualquer requisição — o cluster volta morno sem precisar reaprender. **Logs de auditoria forense:** cada chamada emite trilha clara — `[L1 CACHE HIT]` com `latency=1us`, `[L1 CACHE MISS]` + `[DYNAMIC OK]` com timing do FlareSolverr e o `KbbId` resolvido, `[DYNAMIC MISS]` com a razão (modelo não publicado para o ano, marca sem catálogo, FlareSolverr inacessível). **Casos de uso:** auditoria pré-vôo da cobertura KBB antes de uma avaliação em batch, debug de "veículo não mapeado" em produção, catalogação de rotas descobertas para promoção a SEED. Combinado com `/api/v1/avaliacao/kbb-discovery/index`, dá visibilidade total do estado do cache de mapeamento.',
      params: [
        {
          name: 'codigoFipe',
          type: 'string',
          description:
            'Código FIPE no padrão `000000-0`. **Único campo obrigatório** para identificar o veículo na malha do gateway — o Discovery elimina a necessidade de o operador conhecer slug ou KbbId.',
        },
        {
          name: 'ano',
          type: 'integer',
          description:
            'Ano modelo (4 dígitos, faixa 1900–2100). Compõe a chave de cache junto com o FIPE e é usado para filtrar versões publicadas para aquele ano-modelo no catálogo do portal.',
        },
        {
          name: 'marca',
          type: 'string',
          description:
            'Dica de marca para a busca dinâmica (slugificada: "Volkswagen" → "volkswagen"). Direciona o L3 ao catálogo correto (`/sp/marcas/{slug}/`). Não obrigatório quando a rota já está em L1.',
        },
        {
          name: 'modelo',
          type: 'string',
          description:
            'Dica de modelo (slugificada). O matcher fuzzy (exato → prefixo → substring) tolera variações de nomenclatura — "Onix LT 1.0 Flex" bate com o modelo publicado "onix".',
        },
      ],
      headers: {
        'X-Kbb-Discovery-Source': 'DYNAMIC',
        'X-Kbb-Discovery-Latency': '7915ms (cold) | 1µs (warm)',
        'X-Kbb-Discovery-L1-Size': '4',
      },
      response: {
        fipeCode: '004275-7',
        kbbId: 28248,
        slugMarca: 'chevrolet',
        slugModelo: 'onix',
        slugVersao: 'activ-1-4-8v-at-flex',
        categoria: 'hatchback',
        anoModelo: 2018,
        urlTemplate:
          'https://kbb.com.br/sp/2018/hatchback/chevrolet/onix/activ-1-4-8v-at-flex/28248/preco-de-{canal}/',
        source: 'DYNAMIC',
        discoveredAt: '2026-05-15T14:37:42.132Z',
      },
    },
    {
      title: 'Auto-Discovery KBB (Snapshot do Índice L1)',
      method: 'GET',
      path: '/api/v1/avaliacao/kbb-discovery/index',
      strategy: 'Leitura direta do índice em memória (sem I/O externo)',
      cache: 'N/A — reflete o estado vivo do índice',
      providers: ['Índice L1 em memória (SEED + RUNTIME + DYNAMIC)'],
      badges: [{ label: 'Observabilidade / Diagnóstico', tone: 'info' }],
      description:
        'Devolve o conteúdo atual do índice L1 do Discovery Layer — todas as rotas FIPE → KBB conhecidas pela instância, chaveadas por `{codigoFipe}::{anoModelo}`. Cada entrada traz o campo `source`, que revela a procedência: SEED (embarcada no classpath via fipe_kbb_map.json), RUNTIME (re-hidratada do disco entre reinícios) ou DYNAMIC (descoberta em runtime pela busca no portal). Complementa a rota de resolução: enquanto `/kbb-discovery` resolve um veículo específico, esta expõe o índice inteiro sem disparar nenhuma raspagem. Casos de uso: inspecionar o estado do cache sem dar tail no log, diagnosticar "veículo não mapeado" conferindo se a rota já foi aprendida, e catalogar rotas DYNAMIC para promoção a SEED em uma próxima release. Sem chamada externa e sem FlareSolverr — responde em microssegundos. Atenção ao volume: o payload cresce junto com o índice conforme rotas DYNAMIC são descobertas, então em instâncias antigas a resposta pode ser bem maior que o exemplo abaixo.',
      params: [],
      headers: { 'X-Kbb-Discovery-L1-Size': '3' },
      response: {
        '005340-0::2018': {
          fipeCode: '005340-0',
          kbbId: 3217,
          slugMarca: 'volkswagen',
          slugModelo: 'gol',
          slugVersao: '1-0-flex',
          categoria: 'hatchback',
          anoModelo: 2018,
          urlTemplate:
            'https://kbb.com.br/sp/2018/hatchback/volkswagen/gol/1-0-flex/3217/preco-de-{canal}/',
          source: 'SEED',
          discoveredAt: '2026-05-15T00:00:00Z',
        },
      },
    },
    {
      title: 'Histórico Veicular (Leilão + Sinistro)',
      method: 'GET',
      path: '/api/v1/historico/{placa}',
      strategy: 'Fan-out Paralelo (Virtual Threads) + FlareSolverr + Fail-Soft',
      cache: 'Soft: 6h / Hard: 24h (RefreshAheadCache)',
      providers: ['LeilaoFree', 'ConsultarPlaca', 'PlacaFipe (baseline)'],
      badges: [
        { label: '100% Gratuito (sem token)', tone: 'official' },
        {
          label: 'Engine de Resiliência: FlareSolverr + Virtual Threads',
          tone: 'info',
        },
      ],
      description:
        'Consolidação gratuita do histórico veicular cruzando indícios de LEILÃO e SINISTRO a partir de fontes públicas brasileiras. O orquestrador dispara um fan-out paralelo em Virtual Threads (Project Loom / JEP 444) — wall-time tracks o scraper mais lento, não a soma — com hard-timeout de 12s, todas as fontes protegidas por Circuit Breakers Resilience4j isolados. Cada upstream passa pelo sidecar FlareSolverr (headless Chromium) quando configurado, contornando Cloudflare/JS-Challenge. **Engine de Resiliência (3 camadas):** (1) FlareSolverr pierces Cloudflare emitindo um JA3 fingerprint de Chrome real — Jsoup puro recebe HTTP 403 "Cf-Mitigated=challenge"; (2) Fan-out em virtual threads paraleliza I/O sem custo de pool — 3 scrapers + 1 baseline rodam ao mesmo tempo; (3) Fail-soft individual — fonte que falha (timeout, CB OPEN, layout drift, DNS NXDOMAIN) é desligada de `fontesConsultadas` e a resposta segue com os sobreviventes. Apenas quando *todas* as fontes falham o array vem vazio — ainda assim com HTTP 200, porque "consulta inconclusiva" é informação útil para anti-fraude. **Risco consolidado:** BAIXO (nada consta), MEDIO (leilão OU sinistro), ALTO (leilão E sinistro). **Trilho de Auditoria:** `detalhesLeilao` traz excerto de 240 chars ao redor do primeiro marcador (`leilao`, `salvado`, `recuperacao`, `sinistro`, `perda total`, etc.) extraído via HistoricoScraperSupport (rotação de User-Agents + normalização accent-insensitive de labels). Quando a PlacaFipe baseline responde, ela acrescenta marca/modelo/ano/cidade extraídos do `<td><b>Marca:</b></td><td>VALOR</td>` da página — garantindo trilho de DOM-extraction mesmo quando os scrapers de leilão/sinistro estão indisponíveis. **Cache:** RefreshAheadCache com soft-TTL 6h dispara refresh em background sem travar o caller; hard-TTL 24h amortiza picos de dashboards anti-fraude e protege as fontes frágeis (Cloudflare baniu IPs repetidos em 2024). Casos de uso: anti-fraude pré-compra, due diligence em frota corporativa, score complementar em concessão de crédito para financiamento veicular.',
      params: [
        {
          name: 'placa',
          type: 'string',
          description:
            'Placa nos padrões antigo (ABC1234) ou Mercosul (ABC1D23), case-insensitive. Validação pelo regex `^[A-Za-z]{3}[0-9][A-Za-z0-9][0-9]{2}$` — fora do padrão devolve 400 com ProblemDetail estruturado.',
        },
      ],
      headers: {
        'X-Cache': 'HIT',
        'X-Historico-Fontes-Survivor': '2/3',
        'X-Historico-Risco': 'ALTO',
      },
      response: {
        placa: 'ABC1D23',
        indicioLeilao: true,
        indicioSinistro: true,
        detalhesLeilao:
          '[LeilaoFree] copart 12/03/2024 - sinistro/salvado - leiloeiro xyz | [ConsultarPlaca] indicio de sinistro: SIM | [PlacaFipe] VOLKSWAGEN GOL 1.0 - 2017 — SAO PAULO/SP · registro localizado, sem marcador de leilão/sinistro nesta fonte.',
        riscoConsolidado: 'ALTO',
        fontesConsultadas: ['LeilaoFree', 'ConsultarPlaca', 'PlacaFipe'],
      },
    },
    {
      title: 'Avaliação e Risco Integrado',
      method: 'GET',
      path: '/api/v1/veicular/placa/{placa}/avaliacao-completa',
      strategy:
        'Cross-Domain Engine — Premium-First + Fallback Gratuito + Depreciação Automática',
      cache: 'Histórico: Soft 7d / Hard 30d (RefreshAheadCache)',
      providers: [
        'OlhoNoCarro (Premium API)',
        'Checkauto (Premium API)',
        'LeilaoFree / ConsultarPlaca / PlacaFipe (Fallback gratuito)',
        'WDApi · Keplaca · OLX · MobiAuto · Webmotors · MercadoLivre · FIPE',
        'EstatisticaVeicularService (Anti-Outlier MAD/IQR)',
      ],
      requires: {
        env: 'GATEWAY_OLHONOCARRO_KEY / GATEWAY_CHECKAUTO_KEY',
        label:
          'Chaves premium opcionais — sem elas, a malha de scrapers gratuitos assume automaticamente como fallback de resiliência.',
        isOptional: true,
      },
      badges: [
        { label: 'Motor de Depreciação Automática 20%–30%', tone: 'official' },
        {
          label: 'Engine de Resiliência: API Premium → Scraper Gratuito',
          tone: 'info',
        },
      ],
      description:
        'Motor de inteligência cross-domain que CRUZA dois domínios independentes — a precificação de mercado (Placa + FIPE + raspagem paralela de marketplaces) e o histórico de risco (leilão + sinistro) — e aplica uma DEPRECIAÇÃO AUTOMÁTICA sobre o valor do veículo. As duas pernas rodam concorrentemente em Virtual Threads: o wall-time da rota integrada é max(avaliação, histórico), não a soma. **Engine de Resiliência (Premium-First com Fallback Gratuito):** (1) se `GATEWAY_OLHONOCARRO_KEY` ou `GATEWAY_CHECKAUTO_KEY` estiverem configuradas, o gateway consome as APIs premium oficiais (Olho no Carro / Checkauto) em milissegundos — JSON estruturado, autenticado, sem Cloudflare; (2) se a chave NÃO estiver configurada, o client premium curto-circuita antes do round-trip HTTP e a malha de scrapers gratuitos (LeilaoFree + ConsultarPlaca + PlacaFipe baseline, todos atrás do sidecar FlareSolverr) assume automaticamente como fallback de resiliência — zero config ainda funciona, só mais lento; (3) fail-soft individual — fonte que falha é desligada de `fontesHistorico` sem derrubar a resposta. **Motor de Depreciação Automática (Cross-Domain Logic):** o risco consolidado do histórico é cruzado com o preço médio de mercado: `BAIXO` (nada consta) → preço de mercado mantido integral, `precoAjustadoRisco == precoMedioOriginal`; `MEDIO` (leilão OU sinistro) → redutor de 20%; `ALTO` (leilão E sinistro) → redutor de 30%. O redutor é configurável via `gateway.veicular.risco.redutor-medio` / `redutor-alto`, sempre clampeado à faixa mandatória de 20%–30% no boot — config só ajusta DENTRO do contrato. A base do redutor é o preço médio de mercado; quando os scrapers de marketplace não retornam nada, cai graciosamente para a referência FIPE. **Cache longo:** o passado de um veículo (se já bateu ou foi a leilão) é dado imutável ou de baixíssima volatilidade — o histórico é blindado por um RefreshAheadCache com soft-TTL de 7 dias (dispara refresh em background) e hard-TTL de 30 dias, protegendo tanto as APIs premium metered quanto os endpoints gratuitos Cloudflare-fronted contra hits repetidos. Casos de uso: anti-fraude pré-compra com precificação já ajustada, due diligence em frota corporativa, score de garantia em financiamento veicular (o banco recebe o valor real do colateral, não o de catálogo).',
      params: [
        {
          name: 'placa',
          type: 'string',
          description:
            'Placa nos padrões antigo (ABC1234) ou Mercosul (ABC1D23), case-insensitive. Validação pelo regex `^[A-Za-z]{3}[0-9][A-Za-z0-9][0-9]{2}$` — fora do padrão devolve 400 com ProblemDetail estruturado.',
        },
        {
          name: 'codigoFipe',
          type: 'string',
          description:
            'Código FIPE no padrão 000000-0 (opcional). Quando informado, a referência FIPE entra na resposta e serve de base do redutor caso a raspagem de mercado não retorne anúncios.',
        },
        {
          name: 'uf',
          type: 'string',
          description:
            'UF (2 letras) para regionalizar a raspagem de mercado (opcional). Sem UF, a busca degrada graciosamente para o escopo nacional.',
        },
        {
          name: 'cidade',
          type: 'string',
          description:
            'Cidade para estreitar a raspagem dentro da UF (opcional — só aplicada quando uf também é informada).',
        },
      ],
      headers: {
        'X-Cache': 'HIT',
        'X-Historico-Tier': 'PREMIUM (OlhoNoCarro)',
        'X-Risco-Consolidado': 'ALTO',
        'X-Redutor-Aplicado': '0.30',
      },
      response: {
        placa: 'XYZ9Z99',
        dadosVeiculo: {
          placa: 'XYZ9Z99',
          marca: 'VOLKSWAGEN',
          modelo: 'GOL 1.0 FLEX',
          anoFabricacao: 2017,
          anoModelo: 2018,
          chassi: '***0000',
          municipio: 'Campinas',
          uf: 'SP',
          codigoFipe: '005340-0',
        },
        referenciaFipe: {
          codigoFipe: '005340-0',
          marca: 'VOLKSWAGEN',
          modelo: 'GOL 1.0 FLEX',
          anoModelo: 2018,
          combustivel: 'Gasolina',
          preco: 48700.0,
          mesReferencia: 'maio de 2026',
        },
        mercado: {
          precoMedio: 50820.4,
          precoMedioAjustado: 49920.0,
          menorPreco: 48000.0,
          maiorPreco: 52000.0,
          quantidadeAnunciosEncontrados: 41,
          amostrasDescartadas: 3,
          estatisticaAntiOutlier: {
            algoritmo: 'MAD',
            medianaOriginal: 49850.0,
            medianaAjustada: 49920.0,
            desvioPadraoOriginal: 3120.55,
            desvioPadraoAjustado: 1408.27,
            limiteInferior: 42100.0,
            limiteSuperior: 57600.0,
            amostrasDescartadas: 3,
            amostrasConsideradas: 38,
            coeficienteVariacao: 0.028209,
          },
          fontesConsultadas: [
            {
              fonte: 'OLX',
              statusColeta: 'OK',
              anunciosColetados: 13,
              outliersDescartados: 1,
              linkReferencia:
                'https://www.olx.com.br/autos-e-pecas/carros-vans-e-utilitarios/volkswagen/gol-1-0-flex/ano-2018',
            },
            {
              fonte: 'MobiAuto',
              statusColeta: 'OK',
              anunciosColetados: 9,
              outliersDescartados: 0,
              linkReferencia:
                'https://www.mobiauto.com.br/comprar/volkswagen/gol-1-0-flex/2018',
            },
            {
              fonte: 'Webmotors',
              statusColeta: 'OK',
              anunciosColetados: 11,
              outliersDescartados: 1,
              linkReferencia:
                'https://www.webmotors.com.br/carros/estoque/volkswagen/gol-1-0-flex?anoDe=2018&anoAte=2018',
            },
            {
              fonte: 'MercadoLivre',
              statusColeta: 'OK',
              anunciosColetados: 8,
              outliersDescartados: 1,
              linkReferencia:
                'https://carros.mercadolivre.com.br/volkswagen/gol-1-0-flex/ano-2018/',
            },
          ],
          linksReferencia: [
            'https://www.olx.com.br/autos-e-pecas/carros-vans-e-utilitarios/volkswagen/gol-1-0-flex/ano-2018',
            'https://www.mobiauto.com.br/comprar/volkswagen/gol-1-0-flex/2018',
            'https://www.webmotors.com.br/carros/estoque/volkswagen/gol-1-0-flex?anoDe=2018&anoAte=2018',
            'https://carros.mercadolivre.com.br/volkswagen/gol-1-0-flex/ano-2018/',
          ],
        },
        scoreAvaliacao: 'Em linha com a FIPE',
        avaliacaoKbb: {
          fipeCodeReferencia: '005340-0',
          precoTrocaLojista: { minimo: 41200.0, maximo: 44800.0 },
          precoParticular: { minimo: 47500.0, maximo: 51300.0 },
          variacaoConservacao: { excelente: 1.0, bom: 0.95, regular: 0.87 },
          quilometragemBaseEstimada: 120000,
          disponivel: true,
          urlReferencia:
            'https://kbb.com.br/se/2018/carro/volkswagen/gol/1-0-flex/3217/preco-de-particular/',
          mensagem: '',
        },
        riscoConsolidado: 'ALTO',
        alertaRiscoGrave: true,
        apontamentosHistorico: [
          '[OlhoNoCarro] Leilão Copart Brasil 2024-03-12 - Sinistro/Salvado',
          'Sinistro Perda Total 2024-02-11 - Seguradora XYZ',
          'Score de risco 180 (ALTO)',
        ],
        fontesHistorico: ['OlhoNoCarro'],
        precoMedioOriginal: 50000.0,
        percentualRedutorAplicado: 0.3,
        precoAjustadoRisco: 35000.0,
      },
    },
  ],
  fiscal: [
    {
      title: 'NCM - Catálogo Global e Busca',
      method: 'GET',
      path: '/api/v1/fiscal/ncm',
      strategy: 'Cascata (Siscomex → BrasilAPI)',
      cache: 'Soft: 7d',
      providers: ['Siscomex (Oficial)', 'BrasilAPI'],
      description:
        'Quando acessado sem parâmetros, serve um dump integral dos ~15.156 registros da tabela NCM oficial do Siscomex. Permite busca textual via query parameter. Usa o BrasilAPI como rede de segurança caso o Portal Único fique fora do ar.',
      params: [
        {
          name: 'descricao',
          type: 'string',
          description:
            'Opcional. Texto parcial para busca na descrição do NCM.',
        },
      ],
      headers: { 'X-Cache': 'HIT' },
      response: [
        {
          codigo: '01012100',
          descricao: 'Cavalos reprodutores de raça pura',
          data_inicio: '2022-04-01',
          data_fim: '9999-12-31',
          tipo_ato: 'Res Camex',
          numero_ato: '000272',
          ano_ato: '2021',
        },
      ],
    },
    {
      title: 'eSocial - Risco Ocupacional (Tabela 27)',
      method: 'GET',
      path: '/api/v1/fiscal/esocial/risco-ocupacional',
      strategy: 'In-Memory Canonical Data',
      cache: 'None (In-Memory)',
      providers: ['Tabela 27 eSocial'],
      badges: [
        { label: 'Fonte Oficial eSocial (Tabela 27)', tone: 'official' },
      ],
      description:
        'Retorna os graus de risco (RAT/FAP) e códigos de insalubridade da Tabela 27 do eSocial cruzando IBGE e CBO. Resposta servida nativamente a partir de dados canônicos locais para resiliência máxima, garantindo conformidade com a folha de pagamento.',
      params: [
        {
          name: 'ibge',
          type: 'string',
          description: 'Código IBGE (7 dígitos).',
        },
        { name: 'cbo', type: 'string', description: 'Código CBO (6 dígitos).' },
      ],
      headers: { 'X-Source': 'Local-eSocial' },
      response: {
        codigoIbge: '3550308',
        codigoCbo: '225125',
        grauRiscoRat: 'Grau 3',
        fatorAcidentarioFap: '1.0000',
        periculosidade: 'Insalubridade 20%',
        fonte: 'Tabela 27 eSocial',
      },
    },
    {
      title: 'NCM (Mercosul)',
      method: 'GET',
      path: '/api/v1/fiscal/ncm/{codigo}',
      strategy: 'Sequential Fallback',
      cache: 'Hard: 30d',
      providers: ['BrasilAPI', 'Siscomex'],
      description:
        'Classificação NCM (Mercosul). Suporta busca por código ou descrição.',
      params: [{ name: 'codigo', type: 'string', description: '8 dígitos.' }],
      headers: { 'X-Source': 'Siscomex' },
      response: {
        codigo: '84713012',
        descricao: 'Laptops/Notebooks',
        unidade: 'UN',
      },
    },
    {
      title: 'CFOP (Operações)',
      method: 'GET',
      path: '/api/v1/fiscal/cfop/{codigo}',
      strategy: 'In-Memory Repository',
      cache: 'None',
      providers: ['Convênio SINIEF'],
      description: 'Código Fiscal de Operações e Prestações.',
      params: [{ name: 'codigo', type: 'string', description: '4 dígitos.' }],
      headers: { 'X-Latency': '<1ms' },
      response: {
        codigo: '5102',
        descricao: 'Venda de mercadoria adquirida ou recebida de terceiros',
      },
    },
    {
      title: 'CEST (ICMS-ST)',
      method: 'GET',
      path: '/api/v1/fiscal/cest/{cest}',
      strategy: 'In-Memory Repository',
      cache: 'None',
      providers: ['Convênio ICMS 142/2018'],
      description:
        'Consulta o Código Especificador da Substituição Tributária (CEST). O código de 7 dígitos (SS-III-DD) define a aplicabilidade do ICMS-ST. Servido in-memory para latência sub-milissegundo.',
      params: [
        { name: 'cest', type: 'string', description: '7 dígitos numéricos.' },
      ],
      headers: { 'X-Latency': '<1ms' },
      response: {
        cest: '0100100',
        descricao: 'Protetores de cárter',
        ncm: '84099190',
      },
    },
    {
      title: 'CEST por NCM',
      method: 'GET',
      path: '/api/v1/fiscal/cest/ncm/{ncm}',
      strategy: 'In-Memory Repository',
      cache: 'None',
      providers: ['Convênio ICMS 142/2018'],
      description:
        'Lista todos os códigos CEST aplicáveis a um determinado NCM. Essencial para fluxos de emissão de NF-e onde se conhece o NCM e busca-se a incidência de ST.',
      params: [{ name: 'ncm', type: 'string', description: '2 a 8 dígitos.' }],
      headers: { 'X-Latency': '<1ms' },
      response: [
        {
          cest: '0100100',
          descricao: 'Protetores de cárter',
          ncm: '84099190',
        },
      ],
    },
  ],
  juridico: [
    {
      title: 'Trabalhista - Piso Salarial Sindical',
      method: 'GET',
      path: '/api/v1/juridico/convencoes/piso',
      strategy: 'Client Defensivo + Snapshot',
      cache: 'Hard: 30d',
      providers: ['Sistema Mediador/MTE'],
      badges: [{ label: 'Fonte Oficial MTE (Mediador)', tone: 'official' }],
      description:
        'Mapeia o piso normativo vigente em Acordos e Convenções Coletivas (Sistema Mediador) para o cruzamento CBO + IBGE. Essencial para auditorias de folha e compliance trabalhista. Possui malha de resiliência com snapshot local para garantir robustez jurídica em períodos de indisponibilidade governamental.',
      params: [
        {
          name: 'ibge',
          type: 'string',
          description: 'Código IBGE do município.',
        },
        { name: 'cbo', type: 'string', description: 'Código CBO da ocupação.' },
      ],
      headers: { 'X-Cache': 'HIT', 'X-Source': 'MTE-Mediador' },
      response: {
        codigoIbge: '3550308',
        codigoCbo: '225125',
        pisoVigente: 3215.0,
        sindicatoPatronal: 'SINDIPATRONAL',
        sindicatoLaboral: 'SINDILABORAL',
        validade: '2026-12-31',
        fonte: 'Sistema Mediador/MTE',
      },
    },
    {
      title: 'Sanções (CEIS/CGU)',
      method: 'GET',
      path: '/api/v1/juridico/sancoes/{cnpj}',
      strategy: 'Direct (API Key required)',
      cache: 'Hard: 7d',
      requires: {
        env: 'GATEWAY_JURIDICO_SANCOES_CGU_API_KEY',
        label: 'CGU Key Required',
      },
      providers: ['CGU Transparência'],
      description:
        'Consulta ao CEIS (Empresas Inidôneas). Requer chave de API da CGU obtida no Portal da Transparência.',
      params: [
        { name: 'cnpj', type: 'string', description: 'CNPJ 14 dígitos.' },
      ],
      headers: { 'X-Auth': 'CGU-Key' },
      response: [
        {
          orgaoSancionador: 'MINISTERIO DA SAUDE',
          tipoSancao: 'Inidoneidade',
          dataPublicacao: '2024-01-10',
        },
      ],
    },
    {
      title: 'CND (Certidões)',
      method: 'GET',
      path: '/api/v1/juridico/cnd/{cnpj}',
      strategy: 'Python Sidecar Scraping',
      cache: 'None',
      requires: { env: 'GATEWAY_SISAB_SIDECAR_URL', label: 'Sidecar Required' },
      providers: ['RFB', 'FGTS', 'TST'],
      description:
        'Emissão de Certidões Negativas em tempo real via sidecar com Selenium. O sidecar deve estar rodando para orquestrar o scraping.',
      params: [
        { name: 'cnpj', type: 'string', description: 'CNPJ titular.' },
        { name: 'tipo', type: 'string', description: 'RFB, FGTS ou TST.' },
      ],
      headers: { 'X-Sidecar-Latency': '12s' },
      response: {
        tipo: 'RFB',
        situacao: 'NEGATIVA',
        codigoControle: 'ABC1.2345.XYZ',
        emissao: '2024-05-10T14:00:00Z',
      },
    },
    {
      title: 'Processos Judiciais (DataJud)',
      method: 'GET',
      path: '/api/v1/juridico/processos/{numeroProcesso}',
      strategy: 'Direct (DataJud API)',
      cache: 'Hard: 24h',
      requires: {
        env: 'GATEWAY_JURIDICO_PROCESSOS_DATAJUD_API_KEY',
        label: 'CNJ Key Required',
      },
      providers: ['CNJ DataJud (Oficial)'],
      description:
        'Consulta a base unificada do Poder Judiciário (DataJud) por numeração única CNJ (20 dígitos). Cobre Tribunais Estaduais (TJ), Federais (TRF) e do Trabalho (TRT). Útil para compliance, gestão de contencioso e due diligence.',
      params: [
        {
          name: 'numeroProcesso',
          type: 'string',
          description: 'Numeração única CNJ de 20 dígitos.',
        },
      ],
      headers: { 'X-Cache': 'MISS', 'X-Tribunal': 'TJSP' },
      response: {
        numeroProcesso: '00008323520184013202',
        classe: 'Procedimento Comum Cível',
        assuntos: ['Indenização por Dano Moral', 'Responsabilidade Civil'],
        tribunal: 'TJSP',
        dataUltimaAtualizacao: '2024-05-10T11:30:00Z',
      },
    },
  ],
  saude: [
    {
      title: 'Estatísticas - Profissionais (Densidade)',
      method: 'GET',
      path: '/api/v1/saude/estatisticas/profissionais',
      strategy: 'Memória + CNES/SUS Integração',
      cache: 'Soft: 24h / Hard: 7d',
      providers: ['CNES/SUS', 'Cache Local'],
      badges: [{ label: 'Dados Oficiais CNES/DATASUS', tone: 'official' }],
      description:
        'Retorna a contagem e densidade de profissionais ativos no barramento CNES/SUS para o cruzamento IBGE e CBO. Útil para análise de carência assistencial e planejamento de rede hospitalar.',
      params: [
        {
          name: 'ibge',
          type: 'string',
          description: 'Código IBGE do município (7 dígitos).',
        },
        {
          name: 'cbo',
          type: 'string',
          description: 'Código CBO da ocupação (6 dígitos).',
        },
      ],
      headers: { 'X-Cache': 'HIT', 'X-Engine': 'CNES-Local-Cache' },
      response: {
        codigoIbge: '3550308',
        codigoCbo: '225125',
        quantidadeAtivos: 225,
        profissionaisPorMilHabitantes: 2.25,
        fonte: 'CNES/SUS',
      },
    },
    {
      title: 'SIGTAP — Status do Motor (Self-Host)',
      method: 'GET',
      path: '/api/v1/saude/sigtap/status',
      strategy: 'Always-On Health Probe (não exige cron)',
      cache: 'None',
      providers: ['SQLite Embarcado'],
      badges: [
        { label: 'Self-Host Aware', tone: 'info' },
        { label: 'Sempre disponível (mesmo sem dados)', tone: 'official' },
        { label: 'Painel Completo de Observabilidade', tone: 'info' },
      ],
      description:
        'Painel consolidado de saúde e histórico do motor SIGTAP, organizado em 4 blocos hierárquicos. É a única rota SIGTAP que responde 200 mesmo sem dados — ideal para uso em probes de Kubernetes, dashboards e automações de monitoramento em servidor headless. Bloco (1) configuracao: expõe se o cron está habilitado, a expressão de agendamento e o workDir do container onde os ZIPs e o SQLite residem. Bloco (2) baseAtiva: dados da competência que está servindo a API agora — incluindo contagem de procedimentos indexados, timestamp de promoção e URL de origem do DataSUS. Bloco (3) ultimaExecucao: "batimento cardíaco" da última tentativa de ingestão, com status (ACTIVE/FAILED/STAGING), timestamp de início, flag emAndamento para detectar ETL em progresso e campo notas com mensagem de erro em caso de falha (ex: rejeição por Sanity Checks de volume ou integridade). Bloco (4) historicoRecente: últimos 5 datasets processados com seus status individuais — permite distinguir entre sucesso, falha de download, falha de parsing e arquivos sem novidade. Use ultimaExecucao.status=FAILED + ultimaExecucao.notas para diagnóstico de falhas de rede FTP ou inconsistência nos dados de origem. Use baseAtiva.promovidaEm para verificar se a atualização realmente ocorreu ou se o sistema está servindo dados antigos.',
      params: [],
      headers: { 'X-Cache': 'BYPASS' },
      response: {
        configuracao: {
          cronHabilitado: true,
          cronExpressao: '0 0 3 * * *',
          workDir: '/home/app/.gateway-nacional/sigtap-work',
        },
        baseAtiva: {
          competencia: '202605',
          revisao: '1',
          promovidaEm: '2026-05-14T18:57:56Z',
          totalProcedimentos: 5542,
          fonte:
            'ftp://ftp2.datasus.gov.br/pub/sistemas/tup/downloads/TabelaUnificada_202605_v2605081533.zip',
        },
        ultimaExecucao: {
          iniciadaEm: '2026-05-14T18:55:01Z',
          status: 'ACTIVE',
          notas: null,
          emAndamento: false,
        },
        historicoRecente: [
          {
            id: 3,
            competencia: '202605',
            revisao: '1',
            status: 'ACTIVE',
            iniciadoEm: '2026-05-14T18:55:01Z',
            notas: null,
          },
          {
            id: 2,
            competencia: '202604',
            revisao: '1',
            status: 'ARCHIVED',
            iniciadoEm: '2026-04-10T03:00:01Z',
            notas: null,
          },
          {
            id: 1,
            competencia: '202604',
            revisao: '1',
            status: 'FAILED',
            iniciadoEm: '2026-04-09T03:00:00Z',
            notas:
              "FTP retrieveFile falhou: 425 Can't open data connection. (timeout 60s)",
          },
        ],
        logs: [
          '[12:24:59] [SIGTAP ETL] Validando integridade...',
          '[12:25:16] [SIGTAP ETL] --- ÚLTIMOS 10 PACOTES FTP DATASUS ---',
          '[12:25:17] [SIGTAP ETL] Iniciando transferência de TabelaUnificada_202605_v2605081533.zip',
          '[12:25:19] [SIGTAP ETL] Download concluído com sucesso: 2.04 MB salvos.',
          '[12:25:25] [SIGTAP ETL] Validação concluída: 4983 procedimentos aprovados.',
          '[12:25:25] [SIGTAP ETL] Sucesso! Dataset 2 promovido.',
        ],
      },
    },
    {
      title: 'SIGTAP — Forçar Atualização Imediata',
      method: 'POST',
      path: '/api/v1/saude/sigtap/atualizar',
      strategy: 'FTP Discovery + Blue-Green ETL',
      cache: 'None (invalida cache Redis após promoção)',
      providers: ['DataSUS FTP (ftp2.datasus.gov.br)'],
      requires: {
        env: 'GATEWAY_SIGTAP_CRON_ENABLED=true',
        label: 'SIGTAP Cron Habilitado',
      },
      badges: [
        { label: 'FTP Passivo (NAT-safe)', tone: 'info' },
        { label: 'Blue-Green Atômico', tone: 'official' },
        { label: 'Exige POST', tone: 'info' },
      ],
      description:
        'Aciona manualmente o pipeline de ingestão SIGTAP sem esperar o cron de madrugada. Conecta ao FTP do DataSUS em modo passivo (PASV) — necessário em ambientes Docker/NAT — lista o diretório, identifica a competência e revisão mais recentes e executa o ETL completo: download → extração → parse dos .txt posicionais → inserção em batch → promoção atômica Blue-Green → invalidação do cache Redis. O ZIP baixado é mantido em disco para download posterior via GET /download; o ZIP anterior é removido após promoção bem-sucedida. Em caso de falha, o ZIP novo é apagado e o ACTIVE anterior permanece intacto. Retorna o status atualizado após concluir.',
      params: [],
      headers: { 'X-Cache': 'BYPASS' },
      response: {
        configuracao: {
          cronHabilitado: true,
          cronExpressao: '0 0 3 * * *',
          workDir: '/home/app/.gateway-nacional/sigtap-work',
        },
        baseAtiva: {
          competencia: '202605',
          revisao: '1',
          promovidaEm: '2026-05-14T18:57:56Z',
          totalProcedimentos: 5542,
          fonte:
            'ftp://ftp2.datasus.gov.br/pub/sistemas/tup/downloads/TabelaUnificada_202605_v2605081533.zip',
        },
        ultimaExecucao: {
          iniciadaEm: '2026-05-14T18:55:01Z',
          status: 'ACTIVE',
          notas: null,
          emAndamento: false,
        },
        historicoRecente: [
          {
            id: 3,
            competencia: '202605',
            revisao: '1',
            status: 'ACTIVE',
            iniciadoEm: '2026-05-14T18:55:01Z',
            notas: null,
          },
        ],
        logs: [
          '[12:24:59] [SIGTAP ETL] Validando integridade...',
          '[12:25:16] [SIGTAP ETL] --- ÚLTIMOS 10 PACOTES FTP DATASUS ---',
          '[12:25:17] [SIGTAP ETL] Iniciando transferência de TabelaUnificada_202605_v2605081533.zip',
          '[12:25:19] [SIGTAP ETL] Download concluído com sucesso: 2.04 MB salvos.',
          '[12:25:25] [SIGTAP ETL] Validação concluída: 4983 procedimentos aprovados.',
          '[12:25:25] [SIGTAP ETL] Sucesso! Dataset 2 promovido.',
        ],
      },
    },
    {
      title: 'SIGTAP — Atualização com Streaming de Logs',
      method: 'POST',
      path: '/api/v1/saude/sigtap/atualizar/stream',
      strategy: 'Real-time Chunked Log Streaming',
      cache: 'None',
      providers: ['DataSUS FTP + In-Memory Log Cache'],
      requires: {
        env: 'GATEWAY_SIGTAP_CRON_ENABLED=true',
        label: 'SIGTAP Cron Habilitado',
      },
      badges: [
        { label: 'Real-Time Streaming (SSE/Chunked)', tone: 'official' },
        { label: 'Ideal para Terminais/Curl', tone: 'info' },
        { label: 'Exige POST', tone: 'info' },
      ],
      description:
        'Aciona o pipeline de ingestão manual SIGTAP e mantém a conexão aberta, enviando em tempo real todos os logs do progresso linha a linha (transferência FTP, extração, análise posicional e gravação SQLite). Utiliza cabeçalhos HTTP com desativação de buffering de proxies reversos (como Nginx) e gzip (Content-Encoding: identity) para entrega contínua. Conta com uma fila elástica dedicada (currentRunLogs) para reter até 5.000 logs em cache, prevenindo perdas de logs se a execução terminar rapidamente.',
      params: [],
      headers: {
        'Content-Type': 'text/plain;charset=UTF-8',
        Connection: 'keep-alive',
        'X-Content-Type-Options': 'nosniff',
        'X-Accel-Buffering': 'no',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
      response:
        '[SIGTAP] Iniciando streaming de logs em tempo real...\n[12:25:16] [SIGTAP ETL] --- ÚLTIMOS 10 PACOTES FTP DATASUS ---\n[12:25:16] [SIGTAP ETL] [01] TabelaUnificada_202508_v2509181304.zip (2.01 MB)\n...\n[12:25:19] [SIGTAP ETL] PASSO 1/4: Baixando pacote oficial...\n[12:25:19] [SIGTAP ETL] Progresso do download: 1.0 MB...\n[12:25:19] [SIGTAP ETL] PASSO 2/4: Extraindo arquivos posicionais...\n[12:25:19] [SIGTAP ETL] ... extraídos 5 arquivos\n[12:25:20] [SIGTAP ETL] PASSO 3/4: Processando tabelas e cruzamentos...\n[12:25:20] [SIGTAP ETL] -> [tb_cid] ... 10000 linhas parseadas\n[12:25:25] [SIGTAP ETL] PASSO 4/4: Finalizando e promovendo base...\n[12:25:25] [SIGTAP ETL] Sucesso! Dataset 2 promovido.\n[SIGTAP] Sincronização concluída.',
    },
    {
      title: 'SIGTAP — Download do Pacote ZIP',
      method: 'GET',
      path: '/api/v1/saude/sigtap/download',
      strategy: 'FileSystem Serve (ZIP retido pós-ETL)',
      cache: 'None',
      providers: ['Disco Local (workDir)'],
      requires: {
        env: 'GATEWAY_SIGTAP_CRON_ENABLED=true',
        label: 'SIGTAP Cron Habilitado',
      },
      badges: [
        { label: 'ZIP Original DataSUS', tone: 'official' },
        { label: 'Exige GET /atualizar primeiro', tone: 'info' },
      ],
      description:
        'Serve o arquivo .zip original baixado do FTP do DataSUS na última ingestão bem-sucedida. O arquivo é mantido no workDir do container e substituído apenas quando uma nova competência é promovida. Permite que sistemas externos baixem o pacote posicional original sem precisar acessar diretamente o FTP do DataSUS. Retorna 404 se nenhum /atualizar foi executado ainda (apenas o fixture está ativo, sem ZIP correspondente em disco).',
      params: [],
      headers: {
        'Content-Disposition':
          'attachment; filename="TabelaUnificada_202605_v2605081533.zip"',
        'Content-Type': 'application/zip',
      },
      response: '<binary zip stream>',
    },
    {
      title: 'SIGTAP — Detalhe de Procedimento',
      method: 'GET',
      path: '/api/v1/saude/sigtap/procedimentos/{codigo}',
      strategy: 'SQLite Lookup + RAC Borda',
      cache: 'Hard: 30d / Soft: 7d',
      providers: ['SQLite Embarcado', 'Redis (borda)'],
      requires: {
        env: 'GATEWAY_SIGTAP_CRON_ENABLED=true',
        label: 'SIGTAP Cron Habilitado',
      },
      badges: [
        { label: 'DataSUS Canônico', tone: 'official' },
        { label: 'Blue-Green Madrugada', tone: 'info' },
        { label: 'Exige GATEWAY_SIGTAP_CRON_ENABLED', tone: 'info' },
      ],
      description:
        '⚠️ Esta rota só funciona com GATEWAY_SIGTAP_CRON_ENABLED=true — sem a flag, o gateway responde 503 SIGTAP desativado, pois nenhum SQLite é criado e nenhum DDL é executado. Com a flag ligada: retorna o registro canônico SIGTAP do procedimento de 10 dígitos com valores SA/SH/SP, complexidade, restrições de sexo/idade, financiamento e taxonomia (grupo/subgrupo/forma de organização). Arquitetura "Blue-Green embarcada no SQLite na Madrugada": o cron noturno (03h por default, configurável em GATEWAY_SIGTAP_CRON) baixa o pacote mensal do DataSUS, escreve em um dataset_id STAGING e PROMOVE para ACTIVE em uma única transação atômica — precedido por Sanity Checks rigorosos (volume, schema de códigos e integridade de nomes) para garantir que layouts corrompidos ou parciais do DataSUS não cheguem ao faturamento. Leitores nunca enxergam estado parcial. Resposta cacheada em Redis 30d (hard) / 7d (soft) via RefreshAheadCache para poupar I/O no arquivo .db; cache é invalidado em massa quando uma nova competência é promovida.',
      params: [
        {
          name: 'codigo',
          type: 'string',
          description:
            'Código SIGTAP com exatamente 10 dígitos (ex: 0201010042).',
        },
      ],
      headers: { 'X-Cache': 'HIT', 'X-Sigtap-Competencia': '202605' },
      response: {
        codigo: '0201010042',
        nome: 'BIOPSIA DE BOCA',
        complexidade: 'MEDIA',
        sexo: 'AMBOS',
        idadeMinimaDias: 0,
        idadeMaximaDias: 36500,
        quantidadeMaxima: 1,
        tipoFinanciamento: 'MAC',
        valorSa: 12.43,
        valorSh: 0.0,
        valorSp: 4.17,
        valorTotal: 16.6,
        grupoCodigo: '02',
        subgrupoCodigo: '0201',
        formaOrganizacaoCodigo: '020101',
        competencia: '202605',
      },
    },
    {
      title: 'SIGTAP — Busca Textual de Procedimentos',
      method: 'GET',
      path: '/api/v1/saude/sigtap/procedimentos',
      strategy: 'SQLite LIKE + Índice por Nome + RAC',
      cache: 'Hard: 30d',
      providers: ['SQLite Embarcado'],
      requires: {
        env: 'GATEWAY_SIGTAP_CRON_ENABLED=true',
        label: 'SIGTAP Cron Habilitado',
      },
      badges: [
        { label: 'Index Nome + Prefixo Código', tone: 'info' },
        { label: 'Exige GATEWAY_SIGTAP_CRON_ENABLED', tone: 'info' },
      ],
      description:
        '⚠️ Exige GATEWAY_SIGTAP_CRON_ENABLED=true — sem a flag o data/sigtap.db não existe e a rota devolve 503. Com o módulo habilitado: busca textual otimizada por nome (substring case-insensitive) ou prefixo de código. Aproveita o índice ix_proc_ds_nome do SQLite, ordenando alfabeticamente, com limite default de 100 e teto rígido de 500 resultados para impedir scans agressivos. Cobertura ampla para autocompletes em sistemas de faturamento SUS.',
      params: [
        {
          name: 'busca',
          type: 'string',
          description: 'Termo (substring do nome ou prefixo do código).',
        },
        {
          name: 'limit',
          type: 'integer',
          description: 'Limite 1..500. Default 100.',
        },
      ],
      headers: { 'X-Cache': 'REVALIDATED' },
      response: [
        {
          codigo: '0301010072',
          nome: 'ATENDIMENTO MEDICO EM ATENCAO BASICA',
          complexidade: 'ATENCAO_BASICA',
          tipoFinanciamento: 'PAB',
          valorSa: 10.0,
          valorSh: 0.0,
          valorSp: 0.0,
          valorTotal: 10.0,
          grupoCodigo: '03',
          competencia: '202605',
        },
      ],
    },
    {
      title: 'SIGTAP — CBO × Procedimentos (Faturamento Permitido)',
      method: 'GET',
      path: '/api/v1/saude/sigtap/cbo/{codigoCbo}/procedimentos',
      strategy: 'Index Reverso CBO + Join Procedimento',
      cache: 'Hard: 30d',
      providers: ['SQLite Embarcado'],
      requires: {
        env: 'GATEWAY_SIGTAP_CRON_ENABLED=true',
        label: 'SIGTAP Cron Habilitado',
      },
      badges: [
        { label: 'Anti-Glosa CBO/Procedimento', tone: 'official' },
        { label: 'Exige GATEWAY_SIGTAP_CRON_ENABLED', tone: 'info' },
      ],
      description:
        '⚠️ Exige GATEWAY_SIGTAP_CRON_ENABLED=true para inicializar o SQLite. Com o módulo ativo: retorna todos os procedimentos que o CBO informado está autorizado a faturar na competência ativa. Aproveita o índice reverso ix_pcbo_ds_cbo na junção sigtap_procedimento_cbo. Decisivo para construção de painéis de produção autorizada por categoria profissional (médico, enfermeiro, fonoaudiólogo) e para regras antifraude de faturamento SUS.',
      params: [
        {
          name: 'codigoCbo',
          type: 'string',
          description: 'CBO de 6 dígitos (ex: 225125 = Médico Clínico).',
        },
      ],
      headers: { 'X-Cache': 'HIT' },
      response: [
        {
          codigo: '0201010042',
          nome: 'BIOPSIA DE BOCA',
          valorTotal: 16.6,
          grupoCodigo: '02',
          competencia: '202605',
        },
        {
          codigo: '0301010072',
          nome: 'ATENDIMENTO MEDICO EM ATENCAO BASICA',
          valorTotal: 10.0,
          grupoCodigo: '03',
          competencia: '202605',
        },
        {
          codigo: '0401010104',
          nome: 'EXCISAO E SUTURA DE LESAO NA PELE',
          valorTotal: 41.69,
          grupoCodigo: '04',
          competencia: '202605',
        },
      ],
    },
    {
      title: 'SIGTAP — Procedimento × CBOs (Quem Pode Faturar)',
      method: 'GET',
      path: '/api/v1/saude/sigtap/procedimentos/{codigo}/cbo',
      strategy: 'Junction Lookup + Map Nome CBO',
      cache: 'Hard: 30d',
      providers: ['SQLite Embarcado'],
      requires: {
        env: 'GATEWAY_SIGTAP_CRON_ENABLED=true',
        label: 'SIGTAP Cron Habilitado',
      },
      badges: [
        { label: 'Via Inversa Autoritativa', tone: 'official' },
        { label: 'Exige GATEWAY_SIGTAP_CRON_ENABLED', tone: 'info' },
      ],
      description:
        '⚠️ Exige GATEWAY_SIGTAP_CRON_ENABLED=true — sem a flag o data/sigtap.db nunca é criado e o gateway devolve 503 SIGTAP desativado. Habilitado: via inversa do cruzamento CBO/Procedimento — dado um procedimento, devolve a lista oficial de CBOs habilitados pelo SIGTAP a faturá-lo. Útil para validação prévia de equipe mínima em habilitações de novos serviços e para regras de roteamento de demanda interna em redes APS.',
      params: [
        {
          name: 'codigo',
          type: 'string',
          description: 'Procedimento SIGTAP (10 dígitos).',
        },
      ],
      headers: { 'X-Cache': 'HIT' },
      response: [
        { codigo: '223293', nome: 'MEDICO DE FAMILIA E COMUNIDADE' },
        { codigo: '225125', nome: 'MEDICO CLINICO' },
        { codigo: '225170', nome: 'MEDICO PEDIATRA' },
      ],
    },
    {
      title: 'SIGTAP — CID-10 × Procedimentos (Cobertura por Diagnóstico)',
      method: 'GET',
      path: '/api/v1/saude/sigtap/cid/{codigoCid}/procedimentos',
      strategy: 'Index ix_pcid_ds_cid + Join Procedimento',
      cache: 'Hard: 30d',
      providers: ['SQLite Embarcado'],
      requires: {
        env: 'GATEWAY_SIGTAP_CRON_ENABLED=true',
        label: 'SIGTAP Cron Habilitado',
      },
      badges: [
        { label: 'Cruzamento Diagnóstico', tone: 'info' },
        { label: 'Exige GATEWAY_SIGTAP_CRON_ENABLED', tone: 'info' },
      ],
      description:
        '⚠️ Exige GATEWAY_SIGTAP_CRON_ENABLED=true para o SQLite ser provisionado. Com o módulo ativo: procedimentos cobertos pelo SUS para um CID-10 específico, conforme as relações oficiais SIGTAP. Insumo crítico para protocolos clínicos automatizados e para construção de rotas terapêuticas em prontuários eletrônicos.',
      params: [
        {
          name: 'codigoCid',
          type: 'string',
          description: 'CID-10 (3 a 7 caracteres, ex: I10, J45.0).',
        },
      ],
      headers: { 'X-Cache': 'HIT' },
      response: [
        {
          codigo: '0301010072',
          nome: 'ATENDIMENTO MEDICO EM ATENCAO BASICA',
          valorTotal: 10.0,
          competencia: '202605',
        },
        {
          codigo: '0301010099',
          nome: 'CONSULTA DE PROFISSIONAIS DE NIVEL SUPERIOR NA ATENCAO BASICA',
          valorTotal: 6.3,
          competencia: '202605',
        },
      ],
    },
    {
      title: 'SIGTAP — Procedimento × CIDs Autorizados',
      method: 'GET',
      path: '/api/v1/saude/sigtap/procedimentos/{codigo}/cids',
      strategy: 'Join Procedimento-CID com Flag Obrigatoriedade',
      cache: 'Hard: 30d',
      providers: ['SQLite Embarcado'],
      requires: {
        env: 'GATEWAY_SIGTAP_CRON_ENABLED=true',
        label: 'SIGTAP Cron Habilitado',
      },
      badges: [
        { label: 'Prevenção de Glosa', tone: 'official' },
        { label: 'Exige GATEWAY_SIGTAP_CRON_ENABLED', tone: 'info' },
      ],
      description:
        '⚠️ Exige GATEWAY_SIGTAP_CRON_ENABLED=true — sem a flag o arquivo data/sigtap.db não existe. Habilitado: CIDs autorizados pelo SIGTAP para o procedimento, incluindo a flag obrigatorio — quando true, o procedimento exige aquele CID específico para não ser glosado. Resposta cacheada para acelerar checks repetidos por motores de validação de produção (BPA-I / BPA-C).',
      params: [
        {
          name: 'codigo',
          type: 'string',
          description: 'Procedimento SIGTAP (10 dígitos).',
        },
      ],
      headers: { 'X-Cache': 'HIT' },
      response: [
        {
          codigo: 'O09',
          nome: 'Supervisao de gravidez de alto risco',
          obrigatorio: true,
        },
      ],
    },
    {
      title: 'SIGTAP — Ranking Financeiro (SA + SH + SP)',
      method: 'GET',
      path: '/api/v1/saude/sigtap/procedimentos/valores',
      strategy: 'ORDER BY Soma Calculada + Filtro de Grupo',
      cache: 'Hard: 30d',
      providers: ['SQLite Embarcado'],
      requires: {
        env: 'GATEWAY_SIGTAP_CRON_ENABLED=true',
        label: 'SIGTAP Cron Habilitado',
      },
      badges: [
        { label: 'Análise de Repasse', tone: 'info' },
        { label: 'Exige GATEWAY_SIGTAP_CRON_ENABLED', tone: 'info' },
      ],
      description:
        '⚠️ Exige GATEWAY_SIGTAP_CRON_ENABLED=true. Com o módulo ativo: ordena os procedimentos por valor total (SA+SH+SP) na competência ativa, com filtro opcional por grupo de 2 dígitos (ex: 04 = cirúrgicos, 03 = clínicos). Use ordenar=maior_valor (default) para identificar os procedimentos mais lucrativos por categoria, ou ordenar=menor_valor para mapeamento de baixa remuneração. Insumo direto para análise de mix de produção em gestão hospitalar.',
      params: [
        {
          name: 'grupo',
          type: 'string',
          description: 'Grupo SIGTAP de 2 dígitos (opcional).',
        },
        {
          name: 'ordenar',
          type: 'string',
          description: 'maior_valor (default) | menor_valor.',
        },
        {
          name: 'limit',
          type: 'integer',
          description: 'Limite 1..500. Default 50.',
        },
      ],
      headers: { 'X-Cache': 'HIT' },
      response: [
        {
          codigo: '0401010104',
          nome: 'EXCISAO E SUTURA DE LESAO NA PELE',
          grupoCodigo: '04',
          valorSa: 31.27,
          valorSh: 0.0,
          valorSp: 10.42,
          valorTotal: 41.69,
        },
        {
          codigo: '0301010013',
          nome: 'CONSULTA PRE-NATAL DE GESTACAO DE ALTO RISCO',
          grupoCodigo: '03',
          valorSa: 20.0,
          valorSh: 0.0,
          valorSp: 8.5,
          valorTotal: 28.5,
        },
        {
          codigo: '0201010042',
          nome: 'BIOPSIA DE BOCA',
          grupoCodigo: '02',
          valorSa: 12.43,
          valorSh: 0.0,
          valorSp: 4.17,
          valorTotal: 16.6,
        },
      ],
    },
    {
      title: 'SIGTAP — Exportação JSON Denormalizada (Mês Atual)',
      method: 'GET',
      path: '/api/v1/saude/sigtap/exportacao/mes-atual',
      strategy: 'Full-Table Dump JSON + Maps Auxiliares',
      cache: 'Hard: 30d',
      providers: ['SQLite Embarcado'],
      requires: {
        env: 'GATEWAY_SIGTAP_CRON_ENABLED=true',
        label: 'SIGTAP Cron Habilitado',
      },
      badges: [
        { label: 'Substitui o Pacote Posicional', tone: 'official' },
        { label: 'Exige GATEWAY_SIGTAP_CRON_ENABLED', tone: 'info' },
      ],
      description:
        '⚠️ Exige GATEWAY_SIGTAP_CRON_ENABLED=true para que o data/sigtap.db esteja provisionado. Habilitado: dump paginado da competência ativa em JSON mastigado — procedimentos com taxonomia embutida + mapas código→nome de CBO/CID + relacionamentos N:N por procedimento. Diferente do pacote original do DataSUS, esta rota permite consumo fragmentado (paginação), ideal para sincronização em sistemas legados ou com restrição de memória (ex: PHP 5.x). Recomenda-se o uso de size=500 para equilíbrio entre performance e consumo de RAM.',
      params: [
        {
          name: 'page',
          type: 'number',
          description: 'Página a ser recuperada (0-based).',
        },
        {
          name: 'size',
          type: 'number',
          description:
            'Quantidade de registros por página (default: 500, max: 2000).',
        },
      ],
      headers: { 'X-Cache': 'HIT', 'X-Sigtap-Competencia': '202605' },
      response: {
        competencia: '202605',
        geradoEm: '2026-05-13T03:42:11Z',
        pagina: 0,
        tamanhoPagina: 500,
        totalPaginas: 10,
        totalProcedimentos: 4983,
        procedimentos: [
          {
            codigo: '0201010042',
            nome: 'BIOPSIA DE BOCA',
            valorTotal: 16.6,
            competencia: '202605',
          },
        ],
        cbos: {
          '225125': 'MEDICO CLINICO',
          '223293': 'MEDICO DE FAMILIA E COMUNIDADE',
        },
        cids: {
          I10: 'Hipertensao essencial (primaria)',
          O09: 'Supervisao de gravidez de alto risco',
        },
        procedimentoCbo: { '0301010072': ['223293', '225125', '225170'] },
        procedimentoCid: { '0301010013': ['O09'] },
      },
    },
    {
      title: 'SIGTAP — Auditoria de Compatibilidade CBO/Procedimento',
      method: 'GET',
      path: '/api/v1/saude/sigtap/auditoria',
      strategy: 'Join SQLite + Resposta Resiliente ao Self-Host',
      cache: 'Hard: 30d',
      providers: ['SQLite Embarcado'],
      requires: {
        env: 'GATEWAY_SIGTAP_CRON_ENABLED=true',
        label: 'SIGTAP Cron Habilitado',
        isOptional: true,
      },
      badges: [
        { label: 'Anti-Glosa em Tempo Real', tone: 'official' },
        { label: 'Resposta Graceful Sem Flag', tone: 'info' },
      ],
      description:
        '⚠️ Comportamento dual: COM GATEWAY_SIGTAP_CRON_ENABLED=true, valida a compatibilidade contra a competência DataSUS vigente lendo do data/sigtap.db. SEM a flag (default false), responde 200 com compativel:null + fonte:"sigtap-desativado" — instruindo o consumidor a habilitar o módulo sem quebrar pipelines downstream. É a única rota de leitura que responde graciosamente com o módulo desligado; as demais retornam 503.',
      params: [
        {
          name: 'ibge',
          type: 'string',
          description: 'Código IBGE do município.',
        },
        { name: 'cbo', type: 'string', description: 'Código CBO da ocupação.' },
        {
          name: 'procedimento',
          type: 'string',
          description: 'Procedimento SIGTAP (10 dígitos).',
        },
      ],
      headers: { 'X-Cache': 'HIT', 'X-Engine': 'SIGTAP-SQLite' },
      response: {
        codigoIbge: '3550308',
        codigoCbo: '225125',
        codigoSigtap: '0301010072',
        compativel: true,
        justificativa:
          'CBO autorizado a faturar este procedimento na competência 202605',
        fonte: 'SIGTAP-SQLite/202605',
      },
    },
    {
      title: 'Auditoria APS',
      method: 'GET',
      path: '/api/v1/saude/auditoria/inadimplencia',
      strategy: 'Cross-Domain Pipeline',
      cache: 'Hard: 15d',
      requires: { env: 'GATEWAY_SISAB_SIDECAR_URL', label: 'Sidecar Required' },
      providers: ['e-Gestor', 'CNES', 'SISAB'],
      description:
        'Identifica profissionais que causaram suspensão de repasse financeiro APS. Depende da automação do SISAB-Sidecar.',
      params: [
        { name: 'ibge', type: 'string', description: 'Município.' },
        { name: 'cnes', type: 'string', description: 'Estabelecimento.' },
        { name: 'competencia', type: 'string', description: 'yyyy-MM.' },
      ],
      headers: { 'X-Audit-Score': '100' },
      response: [
        {
          ine: '000123456',
          nomeEquipe: 'ESF CENTRO',
          profissionaisInadimplentes: ['JOAO DA SILVA - MEDICO'],
        },
      ],
    },
    {
      title: 'TUSS — Detalhe por Código (ANS)',
      method: 'GET',
      path: '/api/v1/saude/tuss/{codigo}',
      strategy: 'Cascata Hierárquica (BrasilAPI → Snapshot Local)',
      cache: 'Hard: 7d (tuss/detail)',
      providers: ['BrasilAPI', 'Snapshot Local (~24k códigos)'],
      badges: [{ label: 'Fonte Oficial ANS', tone: 'official' }],
      description:
        'Consulta direta de um código TUSS (Terminologia Unificada da Saúde Suplementar) — usado em faturamento, autorização de procedimentos e troca HL7-XML entre operadoras/prestadores. Engine de Resiliência: Tier 1 chama o proxy BrasilAPI (que consolida a fonte ANS internamente). Tier 2 cai para um snapshot in-memory empacotado no JAR (data/tuss_terms.json, ~24k entradas) — acionado automaticamente se o BrasilAPI estiver com Circuit Breaker aberto. Resultado: o endpoint nunca devolve 503 enquanto o snapshot estiver embarcado.',
      params: [
        {
          name: 'codigo',
          type: 'string',
          description:
            'Código TUSS (6 a 10 dígitos numéricos, sem separadores).',
        },
      ],
      headers: {
        'X-Cache': 'HIT',
        'X-Source': 'BrasilAPI-TUSS',
        ETag: '"tuss-10101012"',
      },
      response: {
        tuss: '10101012',
        nome: 'Consulta em consultório (no horário normal ou preestabelecido)',
      },
    },
    {
      title: 'TUSS — Autocomplete (Typeahead Hospitalar)',
      method: 'GET',
      path: '/api/v1/saude/tuss/autocomplete',
      strategy: 'Cascata Hierárquica + Cache-Control de Borda',
      cache:
        'Sem Redis (rota sub-ms) — Cache-Control: public, max-age=300, stale-while-revalidate=60',
      providers: [
        'BrasilAPI (/api/tuss/v1/autocomplete)',
        'Snapshot Local (early-exit)',
      ],
      badges: [
        { label: 'Fonte Oficial ANS', tone: 'official' },
        { label: 'Otimizado para Typeahead', tone: 'info' },
      ],
      description:
        "Endpoint dedicado para typeahead em UIs de prontuário eletrônico e faturamento hospitalar — o campo 'busque o procedimento' é digitado letra a letra e gera N requests por busca. Diferente de /api/v1/saude/tuss (que devolve a página completa com envelope total/limit/offset), aqui o payload é um ARRAY PLANO [{tuss, nome}, ...] com no máximo 20 entradas, otimizado para sub-50ms ponta-a-ponta no caminho feliz. Engine de Resiliência: Tier 1 — BrasilAPI /api/tuss/v1/autocomplete (com match='prefix' e sort='tuss asc' forçados upstream). Tier 2 — snapshot local in-memory (~24k entradas) com predicado idêntico replicado em Java + EARLY-EXIT ao atingir o limit, evita varrer toda a base. Combinação de filtros: q, name e tuss são todos AND. O q aceita múltiplos tokens separados por espaço — cada token é roteado individualmente (dígitos viram prefixo de código, texto vira contains no nome normalizado sem acentuação). Útil para 'consulta hospitalar' → casa entradas com AMBAS as palavras. CACHE DE BORDA (não Redis): a resposta sai com Cache-Control: public, max-age=300, stale-while-revalidate=60 — o browser/CDN absorve keystrokes repetidos (usuário apaga 'cons' e digita de novo = zero hit na origem) sem o custo de um round-trip Redis num caminho que já é sub-milissegundo. DEGRADAÇÃO GRACIOSA: se a BrasilAPI cair, o snapshot local responde direto do heap sem 503.",
      params: [
        {
          name: 'q',
          type: 'string',
          description:
            "Query livre. Pode conter texto e/ou dígitos misturados; cada token é AND (ex.: 'consulta 1010' → nome contém 'consulta' E código começa com '1010').",
        },
        {
          name: 'name',
          type: 'string',
          description:
            'Filtro adicional só por nome (substring case-insensitive, sem acentuação).',
        },
        {
          name: 'tuss',
          type: 'string',
          description:
            'Filtro adicional só por prefixo numérico de código (até 10 dígitos).',
        },
        {
          name: 'limit',
          type: 'number',
          description: 'Tamanho máximo da página (1 a 20). Default 10.',
        },
      ],
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=300, stale-while-revalidate=60',
        'X-Source': 'BrasilAPI-TUSS',
      },
      response: [
        {
          tuss: '10101012',
          nome: 'Consulta em consultório (no horário normal ou preestabelecido)',
        },
        { tuss: '10101020', nome: 'Consulta em domicílio' },
        { tuss: '10101039', nome: 'Consulta em pronto socorro' },
        { tuss: '10102019', nome: 'Visita hospitalar (paciente internado)' },
      ],
    },
    {
      title: 'TUSS — Busca / Listagem (ANS)',
      method: 'GET',
      path: '/api/v1/saude/tuss',
      strategy: 'Cascata Hierárquica (BrasilAPI → Snapshot Local)',
      cache: 'Hard: 7d (tuss/search)',
      providers: ['BrasilAPI', 'Snapshot Local (~24k códigos)'],
      badges: [{ label: 'Fonte Oficial ANS', tone: 'official' }],
      description:
        "Busca/listagem paginada do dicionário TUSS — combine os parâmetros name (substring case-insensitive, normaliza acentuação) e tuss (prefixo numérico). Sem filtros, devolve a primeira página do dicionário inteiro. Engine de Resiliência: Tier 1 propaga limit/offset diretamente para a BrasilAPI; Tier 2 (snapshot local) aplica os mesmos filtros sobre o índice in-memory e pagina em Java. O campo 'fonte' na resposta identifica de qual tier veio o resultado — útil para o administrador self-host monitorar se o fallback foi acionado.",
      params: [
        {
          name: 'name',
          type: 'string',
          description: 'Substring do nome do procedimento (case-insensitive).',
        },
        {
          name: 'tuss',
          type: 'string',
          description: 'Prefixo do código TUSS (filtra por família).',
        },
        {
          name: 'limit',
          type: 'number',
          description: 'Tamanho da página, 1 a 500 (omitir = página inteira).',
        },
        {
          name: 'offset',
          type: 'number',
          description: 'Deslocamento (default 0).',
        },
      ],
      headers: {
        'X-Cache': 'REVALIDATED',
        'X-Source': 'Local-Snapshot',
        ETag: '"tuss-search-consulta-50-0"',
      },
      response: {
        total: 132,
        limit: 3,
        offset: 0,
        fonte: 'BrasilAPI-TUSS',
        items: [
          {
            tuss: '10101012',
            nome: 'Consulta em consultório (no horário normal ou preestabelecido)',
          },
          { tuss: '10101020', nome: 'Consulta em domicílio' },
          { tuss: '10101039', nome: 'Consulta em pronto socorro' },
        ],
      },
    },
    {
      title: 'CNES — Profissionais (APS)',
      method: 'GET',
      path: '/api/v1/saude/cnes/{cnesBase}/profissionais',
      strategy: 'Sequential Fallback (DataSUS JSON Endpoints)',
      cache: 'Hard: 15d',
      providers: ['CNES (Oficial)'],
      badges: [{ label: 'Fonte Oficial DATASUS', tone: 'official' }],
      description:
        'Lista profissionais vinculados a um estabelecimento de Atenção Primária (APS). Agrega equipes (INE) e seus respectivos profissionais. Requer IBGE pois a indexação upstream é {ibge}{cnes}. Atenção: apenas unidades com equipes APS cadastradas retornam dados; hospitais/clínicas privadas sem APS podem retornar 503 (conexão recusada pelo DATASUS para este escopo).',
      params: [
        { name: 'cnesBase', type: 'string', description: '7 dígitos.' },
        {
          name: 'ibge',
          type: 'string',
          description: '6 ou 7 dígitos (obrigatório).',
        },
      ],
      headers: { 'X-Cache': 'HIT', 'X-Source': 'CNES-DataSUS' },
      response: [
        {
          cns: '700000000000001',
          nome: 'MARIA DA SILVA',
          cbo: '225125',
          descricaoCbo: 'Médico de família e comunidade',
          ine: '0001234567',
          nomeEquipe: 'ESF CENTRO 1',
        },
      ],
    },
    {
      title: 'SISAB — Produção Validada',
      method: 'GET',
      path: '/api/v1/saude/sisab/{ibge}/producao',
      strategy: 'JSF/PrimeFaces Form Submission',
      cache: 'Hard: 15d',
      providers: ['SISAB (Oficial)'],
      badges: [{ label: 'Fonte Oficial SISAB', tone: 'official' }],
      description:
        'Verifica o status de validação (Aprovado/Reprovado) da produção enviada ao SISAB por equipe/competência. Útil para monitorar metas de repasse financeiro. Pode exigir sidecar Selenium para bypass de interações JSF complexas.',
      params: [
        { name: 'ibge', type: 'string', description: 'Município.' },
        { name: 'competencia', type: 'string', description: 'yyyy-MM.' },
      ],
      headers: { 'X-Cache': 'MISS', 'X-Source': 'SISAB-JSF' },
      response: [
        {
          cnes: '2469776',
          ine: '0001234567',
          nomeEquipe: 'ESF CENTRO 1',
          status: 'Aprovado',
          competencia: '2024-02',
        },
      ],
    },
    {
      title: 'ANS — Operadoras',
      method: 'GET',
      path: '/api/v1/saude/ans/operadora/{cnpjOuRegistro}',
      strategy: 'In-Memory Snapshot (PDA ANS)',
      cache: 'None',
      providers: ['ANS (Oficial)'],
      badges: [{ label: 'Fonte Oficial ANS', tone: 'official' }],
      description:
        'Consulta cadastral de operadoras de planos de saúde. Aceita CNPJ (14 dígitos) ou Registro ANS (6 dígitos). Servido in-memory via snapshot consolidado dos relatórios PDA da ANS. Distingue operadoras ATIVAS de CANCELADAS.',
      params: [
        {
          name: 'cnpjOuRegistro',
          type: 'string',
          description: 'CNPJ (14) ou Registro ANS (6).',
        },
      ],
      headers: { 'X-Latency': '<1ms' },
      response: {
        registroAns: '326305',
        cnpj: '29309127000179',
        razaoSocial: 'BRADESCO SAUDE S.A.',
        nomeFantasia: 'BRADESCO SAUDE',
        modalidade: 'Seguradora Especializada em Saúde',
        situacao: 'ATIVA',
      },
    },
    {
      title: 'Indicadores APS (Previne Brasil)',
      method: 'GET',
      path: '/api/v1/saude/indicadores/municipio/{ibge}',
      strategy: 'Sidecar Scraper (SISAB)',
      cache: 'Hard: 30d',
      requires: { env: 'GATEWAY_SISAB_SIDECAR_URL', label: 'Sidecar Required' },
      providers: ['SISAB / Ministério da Saúde'],
      badges: [{ label: 'Termômetro Financeiro APS', tone: 'official' }],
      description:
        'Nota de desempenho (0-10) e detalhamento dos 7 indicadores do Previne Brasil/PMA para um município e quadrimestre (AAAAQq). Crucial para o cálculo do repasse de desempenho federal.',
      params: [
        { name: 'ibge', type: 'string', description: 'Município.' },
        {
          name: 'quadrimestre',
          type: 'string',
          description: 'AAAAQq (ex: 2025Q1).',
        },
      ],
      headers: { 'X-Cache': 'HIT' },
      response: {
        ibge: '3550308',
        municipio: 'São Paulo',
        quadrimestre: '2025Q1',
        notaSintetica: 8.45,
        indicadores: [
          {
            nome: 'Proporção de gestantes com pelo menos 6 consultas pré-natal',
            resultado: 82,
            meta: 60,
            alcancado: true,
          },
        ],
      },
    },
    {
      title: 'Termômetro APS (Relatório Consolidado)',
      method: 'GET',
      path: '/api/v1/saude/relatorios/termometro-aps',
      strategy: 'Parallel Orchestrator (Indicadores + CNES)',
      cache: 'Sem cache direto (herda caches internos)',
      requires: { env: 'GATEWAY_SISAB_SIDECAR_URL', label: 'Sidecar Required' },
      providers: ['SISAB', 'CNES'],
      description:
        "Relatório cruzado que mapeia a nota de desempenho do município diretamente nas unidades de saúde (UBS/USF). Identifica quais estabelecimentos estão 'puxando a nota para baixo', facilitando a busca ativa e gestão de metas.",
      params: [
        { name: 'ibge', type: 'string', description: 'Município.' },
        { name: 'quadrimestre', type: 'string', description: 'AAAAQq.' },
      ],
      headers: { 'X-Pipeline': 'sisab‖cnes' },
      response: {
        municipio: 'São Paulo',
        notaFinal: 7.2,
        unidades: [
          {
            cnes: '2469776',
            nome: 'UBS CENTRO',
            statusRisco: 'URGENTE',
            indicadoresDefasados: ['Pré-Natal', 'Citopatológico'],
          },
        ],
      },
    },
    {
      title: 'FNS — Repasses Federais',
      method: 'GET',
      path: '/api/v1/saude/fns/{ibge}',
      strategy: 'Sequential Fallback (FNS JSON Endpoints)',
      cache: 'Hard: 15d',
      providers: ['Fundo Nacional de Saúde (FNS)'],
      badges: [{ label: 'Inteligência Financeira', tone: 'info' }],
      description:
        'Consulta repasses financeiros realizados pelo FNS para um município. Identifica automaticamente as Unidades Gestoras (UGs) e consolida os pagamentos por CNPJ/Fundo Municipal.',
      params: [
        {
          name: 'ibge',
          type: 'string',
          description: 'Município (6 ou 7 dígitos).',
        },
        { name: 'competencia', type: 'string', description: 'yyyy-MM.' },
      ],
      headers: { 'X-Cache': 'HIT' },
      response: [
        {
          competencia: '2024-02',
          valor: 150000.45,
          bloco: 'Manutenção das Ações e Serviços Públicos de Saúde',
          grupo: 'Atenção Primária',
        },
      ],
    },
    {
      title: 'e-Gestor APS — Detalhamento por Equipe',
      method: 'GET',
      path: '/api/v1/saude/egestor/{ibge}',
      strategy: 'Triple-Step Aggregation (e-Gestor JSON)',
      cache: 'Hard: 15d',
      providers: ['Portal e-Gestor APS'],
      badges: [{ label: 'Custeio por Equipe', tone: 'info' }],
      description:
        'Lista equipes da Atenção Primária reportadas pelo e-Gestor com o respectivo valor de custeio agregado. Consolida múltiplos blocos de pagamento em uma única linha por INE/tipo de equipe.',
      params: [
        {
          name: 'ibge',
          type: 'string',
          description: 'Município (6 ou 7 dígitos).',
        },
        { name: 'competencia', type: 'string', description: 'yyyy-MM.' },
      ],
      headers: { 'X-Cache': 'HIT' },
      response: [
        {
          ine: '0001234567',
          tipoEquipe: 'ESF',
          custeioTotal: 25000.0,
          statusRegularidade: 'Regular',
        },
      ],
    },
  ],
  insights: [
    {
      title: 'Dossiê Corporativo / KYB (Know Your Business)',
      method: 'GET',
      path: '/api/v1/insights/empresa/{cnpj}',
      strategy: 'Agregação Multi-Módulo (CNPJ + Licitações + Simples + CGU)',
      cache: 'Dinâmico (Herdado dos serviços internos)',
      providers: [
        'ReceitaWS',
        'MinhaReceita',
        'Portal Transparência',
        'PNCP/BLL',
      ],
      badges: [{ label: 'High Value Insight', tone: 'official' }],
      description:
        'Consulta abrangente de Know Your Business. A partir do CNPJ, cruza dados cadastrais com histórico de vitórias em licitações, situação no Simples Nacional e verificação de restrições em listas da CGU (CEIS/CNEP). Ideal para análise de crédito, due diligence e homologação de fornecedores.',
      params: [
        {
          name: 'cnpj',
          type: 'string',
          description: 'CNPJ numérico de 14 dígitos.',
        },
      ],
      headers: { 'X-Cache': 'MISS' },
      response: {
        dadosCadastrais: {
          cnpj: '00000000000191',
          razao_social: 'BANCO DO BRASIL S.A.',
          situacao: 'ATIVA',
        },
        simplesNacional: { optante: false, dataOpcao: null },
        restricoesCgu: [],
        licitacoesVencidas: [],
      },
    },
    {
      title: 'Raio-X Municipal (Painel Gestor)',
      method: 'GET',
      path: '/api/v1/insights/municipio/{codigo_ibge}',
      strategy: 'Agregação Multi-Módulo (IBGE + Saúde + Finanças + Clima)',
      cache: 'Dinâmico (Herdado dos serviços internos)',
      providers: ['IBGE', 'SISAB', 'FNS', 'CPTEC/INPE'],
      badges: [{ label: 'Dashboard Ready', tone: 'official' }],
      description:
        'Painel completo sobre o município. Cruza dados demográficos do IBGE, indicadores do Previne Brasil / Termômetro APS, repasses financeiros do Fundo Nacional de Saúde (FNS) e previsão meteorológica atualizada do CPTEC. Entrega todos os insumos para um dashboard de gestão municipal em uma única chamada.',
      params: [
        {
          name: 'codigo_ibge',
          type: 'string',
          description: 'Código IBGE de 7 dígitos do município.',
        },
      ],
      headers: { 'X-Cache': 'MISS' },
      response: {
        dadosDemograficos: {
          nome: 'SÃO PAULO',
          codigo_ibge: '3550308',
        },
        saudeAps: { isf: 8.5 },
        repassesFns: [{ valor: 1500000.0, dataMes: '202302' }],
        clima: {
          cidade: 'São Paulo',
          estado: 'SP',
          previsoes: [],
        },
      },
    },
    {
      title: 'Inteligência Trabalhista - Remuneração',
      method: 'GET',
      path: '/api/v1/insights/trabalhista/remuneracao',
      strategy: 'Consolidado + RAC',
      cache: 'Soft: 24h / Hard: 7d',
      providers: ['Novo CAGED/PDET'],
      badges: [{ label: 'Fonte Oficial CAGED/PDET', tone: 'official' }],
      description:
        'Retorna médias salariais, teto e piso baseados nos microdados do Novo CAGED/PDET. Útil para estudos de mercado, viabilidade de contratação e dashboards econômicos regionais.',
      params: [
        {
          name: 'ibge',
          type: 'string',
          description: 'Código IBGE (7 dígitos).',
        },
        { name: 'cbo', type: 'string', description: 'Código CBO (6 dígitos).' },
      ],
      headers: { 'X-Cache': 'HIT', 'X-Source': 'CAGED-Consolidated' },
      response: {
        codigoIbge: '3550308',
        codigoCbo: '225125',
        remuneracaoMedia: 7715.0,
        tetoSalarial: 11572.5,
        pisoSalarial: 5400.5,
        fonte: 'Novo CAGED/PDET',
        periodoReferencia: '2026-04',
      },
    },
    {
      title: 'Health Score B2B (Dossiê de Onboarding por CNPJ)',
      method: 'GET',
      path: '/api/v1/insights/health-score/{cnpj}',
      strategy: 'Orquestrador (CNPJ sequencial → CNAE + Heurística paralelos)',
      cache:
        'Sem cache no orquestrador (caches herdados dos serviços internos)',
      providers: [
        'BrasilAPI CNPJ',
        'ReceitaWS',
        'MinhaReceita',
        'IBGE CONCLA (CNAE)',
        'Snapshot Local CNAE',
      ],
      description:
        "Dossiê agregador para onboarding B2B (clínicas no ERP CerneBR). A partir de UM CNPJ, devolve em uma só resposta: (1) cadastro Receita Federal — razão social, situação, endereço; (2) descrição oficial CONCLA do CNAE principal; (3) sinal HEURÍSTICO de pertencimento ao setor saúde, derivado da divisão CNAE (2 primeiros dígitos). Pipeline: Etapa A — CnpjService.findByCnpj em cascata BrasilAPI → ReceitaWS → MinhaReceita; o cnaePrincipal retornado vira insumo. Etapa B (CnaeService — IBGE → snapshot local) e Etapa C (classificador heurístico de setor) rodam em paralelo via Virtual Threads (Java 21) — economia pura de latência agregada. Heurística do setor saúde: divisões 86/87/88 da CONCLA (Seção Q) marcam setorSaude=true e devolvem orientação textual para o ERP consultar CNES por estabelecimento+IBGE no próximo passo (o gateway NÃO faz lookup CNES por CNPJ — o DATASUS não indexa assim). Resiliência: Etapa A em 503 → endpoint devolve 503; Etapa B em 503 → ramoAtividade vem com descricao='Descrição indisponível…' e a resposta segue 200 (degradação graciosa).",
      params: [
        {
          name: 'cnpj',
          type: 'string',
          description:
            'CNPJ com 14 dígitos numéricos, sem pontuação (regex \\d{14}).',
        },
      ],
      headers: {
        'Content-Type': 'application/json',
        'X-Cache': 'MISS',
        'X-Pipeline': 'cnpj→(cnae‖setor)',
      },
      response: {
        empresa: {
          cnpj: '12345678000199',
          razaoSocial: 'HOSPITAL SANTA CASA DE MISERICÓRDIA LTDA',
          nomeFantasia: 'SANTA CASA',
          situacao: 'ATIVA',
          cep: '01310100',
          uf: 'SP',
          municipio: 'São Paulo',
        },
        ramoAtividade: {
          codigo: '8610101',
          descricao:
            'Atividades de atendimento hospitalar, exceto pronto-socorro e unidades para atendimento a urgências',
        },
        registroSaude: {
          setorSaude: true,
          categoria: 'Atividades de atenção à saúde humana',
          observacao:
            'Estabelecimento provável da rede de saúde — consultar /api/v1/saude/cnes/{cnesBase}/profissionais?ibge={ibge} quando o código CNES do estabelecimento estiver disponível.',
        },
      },
    },
  ],
  operacional: [
    {
      title: 'CPTEC - Cidades (Catálogo Completo)',
      method: 'GET',
      path: '/api/v1/operacional/cptec/cidades',
      strategy: 'Parallel Letter Sweep',
      cache: 'Hard: 24h',
      providers: ['CPTEC/INPE (Oficial)', 'BrasilAPI'],
      description:
        'Catálogo global de cidades suportadas para consultas meteorológicas. Como o INPE não expõe uma rota irrestrita, o Gateway Nacional processa um sweep a-z assíncrono para mapear e deduplicar toda a base de IDs e Cidades do CPTEC (~5k itens).',
      params: [],
      headers: { 'X-Cache': 'HIT' },
      response: [
        {
          nome: 'São Benedito',
          estado: 'CE',
          id: 4750,
        },
      ],
    },
    {
      title: 'SINE - Vagas de Emprego',
      method: 'GET',
      path: '/api/v1/operacional/sine/vagas',
      strategy: 'SINE API + RAC',
      cache: 'Soft: 1h / Hard: 6h',
      providers: ['SINE/MTE'],
      badges: [{ label: 'Fonte Oficial SINE/MTE', tone: 'official' }],
      description:
        'Consome as vagas ativas do painel do SINE (MTE) filtradas pelo município e ocupação. Engine de resiliência protegida por RAC para garantir disponibilidade mesmo sob instabilidade do serviço governamental.',
      params: [
        {
          name: 'ibge',
          type: 'string',
          description: 'Código IBGE (7 dígitos).',
        },
        { name: 'cbo', type: 'string', description: 'Código CBO (6 dígitos).' },
      ],
      headers: { 'X-Cache': 'REVALIDATED', 'X-Source': 'MTE-API' },
      response: {
        codigoIbge: '3550308',
        codigoCbo: '225125',
        vagasDisponiveis: 5,
        fonte: 'SINE/MTE',
        ultimaAtualizacao: '2026-05-12T17:20:12.365',
      },
    },
    {
      title: 'Feriados (Nac/Est)',
      method: 'GET',
      path: '/api/v1/calendario/feriados/{ano}',
      strategy: 'Sequential Fallback',
      cache: 'Hard: 365d',
      providers: ['BrasilAPI', 'Nager.Date', 'In-Memory Meeus'],
      description:
        'Lista de feriados nacionais e estaduais brasileiros (incluindo datas móveis).',
      params: [
        { name: 'ano', type: 'string', description: 'Ano 4 dígitos.' },
        {
          name: 'siglaUf',
          type: 'string',
          description: 'Sigla da UF (opcional).',
        },
      ],
      headers: { 'X-Cache': 'HIT' },
      response: [
        {
          date: '2025-12-25',
          name: 'Natal',
          type: 'National',
        },
      ],
    },
    {
      title: 'Próximo Dia Útil',
      method: 'GET',
      path: '/api/v1/calendario/proximo-dia-util',
      strategy: 'Sequential Fallback (reusa o catálogo de feriados)',
      cache: 'Hard: 365d',
      providers: ['BrasilAPI', 'Nager.Date', 'In-Memory Meeus'],
      description:
        'A partir de uma data-base, devolve o próximo dia útil — pulando sábados, domingos e feriados. Quando a data-base já é um dia útil, ela mesma é devolvida (diasAdicionados = 0). Informando siglaUf, o cálculo passa a considerar também os feriados estaduais daquela UF, além dos nacionais; sem a UF, apenas os nacionais são pulados. Casos de uso: cálculo de vencimento de boleto, prazo processual, data de compensação e SLA contratual em dias úteis.',
      params: [
        {
          name: 'data',
          type: 'string',
          description:
            'Data-base no formato ISO-8601 yyyy-MM-dd (ex.: 2024-01-01). Formato diferente devolve 400.',
        },
        {
          name: 'siglaUf',
          type: 'string',
          description:
            'Sigla da UF com 2 letras. OPCIONAL — quando informada, feriados estaduais também são considerados.',
        },
      ],
      headers: { 'X-Cache': 'HIT' },
      response: {
        dataBase: '2024-01-01',
        proximoDiaUtil: '2024-01-02',
        diasAdicionados: 1,
      },
    },
    {
      title: 'Rastreio (Correios)',
      method: 'GET',
      path: '/api/v1/rastreio/{codigo}',
      strategy: 'Sequential Fallback',
      cache: 'Hard: 1h',
      providers: ['Link&Track', 'BrasilAPI', 'Correios'],
      description:
        'Rastreamento unificado de encomendas Correios com histórico completo.',
      params: [
        { name: 'codigo', type: 'string', description: 'Ex: LB123456789BR.' },
      ],
      headers: { 'X-Cache': 'MISS' },
      response: {
        codigo: 'LB123456789BR',
        eventos: [
          {
            data: '2024-05-10T10:00:00',
            local: 'CTE SAO PAULO',
            status: 'Objeto postado',
          },
        ],
        isEntregue: false,
      },
    },
    {
      title: 'CPTEC — Cidades (Lookup)',
      method: 'GET',
      path: '/api/v1/operacional/cptec/cidade/{nome}',
      strategy: 'Hedged Request',
      cache: 'Hard: 1h (cptec/cidade)',
      providers: ['CPTEC/INPE (Oficial XML)', 'BrasilAPI'],
      badges: [{ label: 'Fonte Oficial CPTEC/INPE', tone: 'official' }],
      description:
        'Busca cidades no banco do CPTEC pelo nome — devolve o id numérico exigido pelas rotas de previsão e ondas. Engine de Resiliência: hedge paralelo entre CPTEC/INPE direto (XML legado em HTTP) e BrasilAPI (proxy do mesmo XML, com Cloudflare na borda). O HedgedExecutor cancela o perdedor para preservar quota; se ambos falharem, retorna 503 RFC 7807. Cache TTL 1h cobre rajadas de dashboards agro/logístico sem servir nada estranho.',
      params: [
        {
          name: 'nome',
          type: 'string',
          description: 'Nome ou trecho da cidade (mínimo 2 caracteres).',
        },
      ],
      headers: {
        'X-Cache': 'HIT',
        'X-Hedged-Winner': 'CPTEC-INPE',
        ETag: '"cptec-cidade-sao-paulo"',
      },
      response: [
        { nome: 'São Paulo', estado: 'SP', regiao: 'Sudeste', id: 244 },
        { nome: 'São Paulo', estado: 'RS', regiao: 'Sul', id: 4914 },
      ],
    },
    {
      title: 'CPTEC — Condições METAR de todas as Capitais',
      method: 'GET',
      path: '/api/v1/operacional/cptec/clima/capital',
      strategy: 'Hedged Request',
      cache: 'Hard: 1h (cptec/capitais)',
      providers: ['CPTEC/INPE (Oficial XML)', 'BrasilAPI'],
      badges: [{ label: 'Fonte Oficial CPTEC/INPE', tone: 'official' }],
      description:
        'Snapshot METAR atual das 27 capitais brasileiras — temperatura, pressão, vento e condição traduzida (sigla CPTEC + descrição). Engine de Resiliência: hedge paralelo entre o XML legado do INPE (http://servicos.cptec.inpe.br/XML/capitais/condicoesAtuais.xml) e a BrasilAPI; o vencedor é canalizado para o cliente, o perdedor é cancelado.',
      params: [],
      headers: {
        'X-Cache': 'HIT',
        'X-Hedged-Winner': 'BrasilAPI-CPTEC',
        ETag: '"cptec-capitais-2026-05-10T13"',
      },
      response: [
        {
          codigoIcao: 'SBSP',
          atualizadoEm: '2026-05-10T13:00',
          pressaoAtmosferica: '1014',
          vento: '12',
          direcaoVento: '180',
          umidade: '65',
          condicao: 'ec',
          condicaoDesc: 'Encoberto com Chuvas Isoladas',
          temp: '22',
        },
        {
          codigoIcao: 'SBBR',
          atualizadoEm: '2026-05-10T13:00',
          pressaoAtmosferica: '1015',
          vento: '8',
          direcaoVento: '90',
          umidade: '45',
          condicao: 'ps',
          condicaoDesc: 'Predomínio de Sol',
          temp: '27',
        },
      ],
    },
    {
      title: 'CPTEC — Condições METAR por Aeroporto (ICAO)',
      method: 'GET',
      path: '/api/v1/operacional/cptec/clima/aeroporto/{icao}',
      strategy: 'Hedged Request',
      cache: 'Hard: 1h (cptec/aeroporto)',
      providers: ['CPTEC/INPE (Oficial XML)', 'BrasilAPI'],
      badges: [{ label: 'Fonte Oficial CPTEC/INPE', tone: 'official' }],
      description:
        'Condições METAR atuais para um aeroporto específico via código ICAO de 4 letras. Útil para janelas de pouso/decolagem, planejamento de rota de carga aérea e operações 24h. Engine de Resiliência: hedge paralelo entre /estacao/{icao}/condicoesAtuais.xml (INPE) e /api/cptec/v1/clima/aeroporto/{icao} (BrasilAPI). O cliente recebe a primeira resposta válida; cache absorve consultas repetidas durante a mesma janela meteorológica.',
      params: [
        {
          name: 'icao',
          type: 'string',
          description: 'Código ICAO de 4 letras (ex: SBGR para Guarulhos).',
        },
      ],
      headers: { 'X-Cache': 'MISS', 'X-Hedged-Winner': 'CPTEC-INPE' },
      response: {
        codigoIcao: 'SBGR',
        atualizadoEm: '2026-05-10T13:00',
        pressaoAtmosferica: '1014',
        vento: '10',
        direcaoVento: '170',
        umidade: '60',
        condicao: 'pn',
        condicaoDesc: 'Parcialmente Nublado',
        temp: '23',
      },
    },
    {
      title: 'CPTEC — Previsão Climática (até 6 dias)',
      method: 'GET',
      path: '/api/v1/operacional/cptec/clima/previsao/{cityCode}',
      strategy: 'Hedged Request',
      cache: 'Hard: 1h (cptec/previsao)',
      providers: ['CPTEC/INPE (Oficial XML)', 'BrasilAPI'],
      badges: [{ label: 'Fonte Oficial CPTEC/INPE', tone: 'official' }],
      description:
        'Previsão climática multi-dias para uma cidade brasileira — temperatura mínima/máxima, condição traduzida e índice UV. Use ?dias=N (1–6) para reduzir a janela. Engine de Resiliência: hedge paralelo INPE+BrasilAPI; o INPE serve XML legado (HTTP, pode picar sob carga matinal de briefings agro), a BrasilAPI tem latência mais alta mas estabilidade maior (Cloudflare na borda). Hedge garante a menor latência dos dois caminhos saudáveis.',
      params: [
        {
          name: 'cityCode',
          type: 'number',
          description:
            'Código numérico da cidade (use /cptec/cidade/{nome} para descobrir).',
        },
        {
          name: 'dias',
          type: 'number',
          description:
            'Janela 1–6 dias (default 3). Acima de 6 é silenciosamente truncado pelo upstream.',
        },
      ],
      headers: {
        'X-Cache': 'HIT',
        'X-Hedged-Winner': 'BrasilAPI-CPTEC',
        ETag: '"cptec-prev-244-3"',
      },
      response: {
        cidade: 'São Paulo',
        estado: 'SP',
        atualizadoEm: '10/05/2026 13:00',
        clima: [
          {
            data: '2026-05-11',
            condicao: 'pn',
            condicaoDesc: 'Parcialmente Nublado',
            min: 14,
            max: 22,
            indiceUv: 8,
          },
          {
            data: '2026-05-12',
            condicao: 'ci',
            condicaoDesc: 'Chuvas Isoladas',
            min: 15,
            max: 20,
            indiceUv: 6,
          },
          {
            data: '2026-05-13',
            condicao: 'ps',
            condicaoDesc: 'Predomínio de Sol',
            min: 13,
            max: 24,
            indiceUv: 9,
          },
        ],
      },
    },
    {
      title: 'CPTEC — Previsão Semanal por Coordenadas (lat/long)',
      method: 'GET',
      path: '/api/v1/operacional/cptec/clima/previsao/semana/{lat}/{lon}',
      strategy: 'Hedged Request (Coordenadas → cidade mais próxima)',
      cache: 'Hard: 1h (cptec, key arredondada 4 casas decimais ≈ 11m)',
      providers: ['CPTEC/INPE (Oficial XML)', 'BrasilAPI'],
      badges: [{ label: 'Fonte Oficial CPTEC/INPE', tone: 'official' }],
      description:
        "Previsão semanal (até 6 dias) a partir de coordenadas geográficas WGS84 — dispensa o lookup prévio de cityCode. Caso de uso típico: frotas com telemetria GPS, drones agro, fazendas com coordenadas fixas, ERPs de logística que cruzam lat/long de hubs/entregas. O CPTEC resolve internamente a estação meteorológica mais próxima do ponto e devolve a previsão dessa cidade. Engine de Resiliência: hedge paralelo entre INPE (/cidade/7dias/{lat}/{long}/previsaoLatLon.xml, XML legado em HTTP) e BrasilAPI (proxy do mesmo XML, com Cloudflare). HedgedExecutor cancela o perdedor para preservar quota; ambos fora → 503. Cache-key arredondada a 4 casas decimais (~11 metros) colapsa o jitter natural de GPS — dois pings do mesmo veículo em pontos vizinhos compartilham o registro Redis. Pontos fora do território brasileiro (mar aberto, países vizinhos) retornam 503 com 'cidade não localizada'.",
      params: [
        {
          name: 'lat',
          type: 'number',
          description:
            'Latitude em graus decimais WGS84 (Brasil aproximadamente -33 a 5).',
        },
        {
          name: 'lon',
          type: 'number',
          description:
            'Longitude em graus decimais WGS84 (Brasil aproximadamente -75 a -34).',
        },
        {
          name: 'dias',
          type: 'number',
          description: 'Janela 1–6 dias (default 6).',
        },
      ],
      headers: {
        'X-Cache': 'HIT',
        'X-Hedged-Winner': 'CPTEC-INPE',
        ETag: '"cptec-prev-semana--23.5505--46.6333"',
      },
      response: {
        cidade: 'São Paulo',
        estado: 'SP',
        atualizadoEm: '10/05/2026 13:00',
        clima: [
          {
            data: '2026-05-11',
            condicao: 'pn',
            condicaoDesc: 'Parcialmente Nublado',
            min: 14,
            max: 22,
            indiceUv: 8,
          },
          {
            data: '2026-05-12',
            condicao: 'ci',
            condicaoDesc: 'Chuvas Isoladas',
            min: 15,
            max: 20,
            indiceUv: 6,
          },
          {
            data: '2026-05-13',
            condicao: 'ps',
            condicaoDesc: 'Predomínio de Sol',
            min: 13,
            max: 24,
            indiceUv: 9,
          },
          {
            data: '2026-05-14',
            condicao: 'pn',
            condicaoDesc: 'Parcialmente Nublado',
            min: 14,
            max: 23,
            indiceUv: 7,
          },
          {
            data: '2026-05-15',
            condicao: 'ec',
            condicaoDesc: 'Encoberto com Chuvas Isoladas',
            min: 13,
            max: 19,
            indiceUv: 5,
          },
          {
            data: '2026-05-16',
            condicao: 'c',
            condicaoDesc: 'Chuva',
            min: 12,
            max: 17,
            indiceUv: 4,
          },
        ],
      },
    },
    {
      title: 'CPTEC — Ondas e Vento Marítimo',
      method: 'GET',
      path: '/api/v1/operacional/cptec/ondas/{cityCode}',
      strategy: 'Hedged Request',
      cache: 'Hard: 1h (cptec/ondas)',
      providers: ['CPTEC/INPE (Oficial XML)', 'BrasilAPI'],
      badges: [{ label: 'Fonte Oficial CPTEC/INPE', tone: 'official' }],
      description:
        'Boletim de ondas e vento marítimo agrupado por dia para cidades litorâneas — alimenta planejamento portuário, descarga de granéis, logística costeira e janelas de cabotagem. Engine de Resiliência: hedge paralelo entre INPE (/cidade/{code}/todos/tempos/ondas.xml) e BrasilAPI (/api/cptec/v1/ondas/{code}/{dias}). O Gateway agrupa medições hora-a-hora em buckets de dia para reduzir payload.',
      params: [
        {
          name: 'cityCode',
          type: 'number',
          description: 'Código numérico da cidade litorânea.',
        },
        {
          name: 'dias',
          type: 'number',
          description: 'Janela 1–6 dias (default 3).',
        },
      ],
      headers: { 'X-Cache': 'HIT', 'X-Hedged-Winner': 'CPTEC-INPE' },
      response: {
        cidade: 'Itaqui',
        estado: 'MA',
        atualizadoEm: '10/05/2026 13:00',
        ondas: [
          {
            data: '2026-05-11',
            dadosOndas: [
              {
                hora: '06:00-03',
                vento: '12',
                direcaoVento: 'NE',
                direcaoVentoDesc: 'Nordeste',
                alturaOnda: '1.2',
                direcaoOnda: 'S',
                direcaoOndaDesc: 'Sul',
                agitacao: 'Moderado',
              },
              {
                hora: '12:00-03',
                vento: '15',
                direcaoVento: 'E',
                direcaoVentoDesc: 'Leste',
                alturaOnda: '1.5',
                direcaoOnda: 'SE',
                direcaoOndaDesc: 'Sudeste',
                agitacao: 'Moderado',
              },
            ],
          },
        ],
      },
    },
    {
      title: 'Status Público (Observabilidade Self-Host)',
      method: 'GET',
      path: '/api/v1/status',
      strategy: 'Agregação de MeterRegistry + CircuitBreakerRegistry',
      cache:
        'Sem cache de servidor — Cache-Control: no-store (sempre real-time)',
      providers: ['Micrometer', 'Resilience4j', 'Redis (ping)'],
      badges: [
        { label: 'Endpoint Público (sem auth)', tone: 'info' },
        { label: 'Sem Rate-Limit', tone: 'info' },
      ],
      description:
        "Snapshot consolidado da saúde do gateway e providers upstream — formato amigável para STATUS PAGES públicos (estilo status.cernebr.com) e UPTIME MONITORS externos. Substitui o parsing de /actuator/health (que mistura JVM, Redis e providers num único blob e em produção fica protegido por show-details: when-authorized). Engine de Agregação: ITERA o MeterRegistry filtrando 'gateway.provider.requests' (counter tagueado com domain/provider/outcome) — calcula total de requisições + taxa de sucesso por (domínio, provider). Para latência média, itera 'gateway.provider.latency' (timer com as mesmas tags). Para o estado do Circuit Breaker, consulta o CircuitBreakerRegistry do Resilience4j; o match métrica→CB é fuzzy (normalização lowercase sem hífen, busca por substring) porque os nomes seguem convenções diferentes (provider tag 'bcb-olinda-ptax' ↔ CB name 'cambioBcbOlindaCB'). Critério de Status por PROVIDER: CB OPEN/FORCED_OPEN ou taxa de falha > 50% = indisponivel; CB HALF_OPEN ou taxa entre 5%-50% = degradado; CB CLOSED (ou ausente) e taxa ≤ 5% = operacional; sem requisições históricas = sem_trafego (evita falsa sensação de saúde antes da primeira request). Critério por DOMÍNIO: pior caso entre os providers ativos. PÚBLICO + SEM RATE-LIMIT: o WebMvcConfig exclui deliberadamente /api/v1/status do interceptor de rate-limit (caso o gateway esteja rodando em modo Playground com limite ativo) — durante um incidente, o número de checks externos AUMENTA, então rate-limitar a observabilidade é exatamente o oposto do que se precisa. Cache-Control: no-store impede que CDN/browser congelem um snapshot e mascarem o incidente em curso. Custo: ~50ms (iteração linear sobre meters + ping Redis com timeout curto); monitors 1×/min absorvem isso confortavelmente.",
      params: [],
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
      },
      response: {
        versao: '0.0.1-SNAPSHOT',
        ambiente: 'default',
        geradoEm: '2026-05-11T18:30:00Z',
        gateway: {
          status: 'degradado',
          uptime: '3d 4h 12m',
          redis: { status: 'operacional', latenciaMs: 2 },
        },
        dominios: [
          {
            nome: 'cambio',
            status: 'degradado',
            requisicoes: 12483,
            taxaSucesso: 0.94,
            providers: [
              {
                nome: 'awesomeapi-cambio',
                status: 'operacional',
                requisicoes: 4831,
                taxaSucesso: 0.99,
                latenciaMediaMs: 412,
                circuitBreaker: 'CLOSED',
              },
              {
                nome: 'bcb-olinda-ptax',
                status: 'indisponivel',
                requisicoes: 3812,
                taxaSucesso: 0.21,
                latenciaMediaMs: 1217,
                circuitBreaker: 'OPEN',
              },
              {
                nome: 'brasilapi-ptax',
                status: 'operacional',
                requisicoes: 3840,
                taxaSucesso: 0.97,
                latenciaMediaMs: 638,
                circuitBreaker: 'CLOSED',
              },
            ],
          },
          {
            nome: 'cep',
            status: 'operacional',
            requisicoes: 87412,
            taxaSucesso: 0.99,
            providers: [
              {
                nome: 'awesomeapi',
                status: 'operacional',
                requisicoes: 28140,
                taxaSucesso: 0.99,
                latenciaMediaMs: 285,
                circuitBreaker: 'CLOSED',
              },
              {
                nome: 'brasilapi',
                status: 'operacional',
                requisicoes: 30482,
                taxaSucesso: 0.99,
                latenciaMediaMs: 312,
                circuitBreaker: 'CLOSED',
              },
              {
                nome: 'viacep',
                status: 'operacional',
                requisicoes: 28790,
                taxaSucesso: 1.0,
                latenciaMediaMs: 198,
                circuitBreaker: 'CLOSED',
              },
            ],
          },
          {
            nome: 'cptec',
            status: 'sem_trafego',
            requisicoes: 0,
            taxaSucesso: null,
            providers: [
              {
                nome: 'brasilapi-cptec',
                status: 'sem_trafego',
                requisicoes: 0,
                taxaSucesso: null,
                latenciaMediaMs: null,
                circuitBreaker: 'CLOSED',
              },
              {
                nome: 'cptec-inpe',
                status: 'sem_trafego',
                requisicoes: 0,
                taxaSucesso: null,
                latenciaMediaMs: null,
                circuitBreaker: 'CLOSED',
              },
            ],
          },
        ],
      },
    },
    {
      title: 'Registro.br — Disponibilidade de Domínio (WHOIS)',
      method: 'GET',
      path: '/api/v1/operacional/registrobr/{dominio}',
      strategy: 'Hedged Request',
      cache: 'Hard: 10min (registroBr)',
      providers: ['Registro.br (NIC.br Oficial)', 'BrasilAPI'],
      badges: [{ label: 'Fonte Oficial NIC.br', tone: 'official' }],
      description:
        'Consulta WHOIS de disponibilidade de domínios .br (todos os TLDs publicados pelo NIC.br: .com.br, .net.br, .gov.br, etc.). Resposta canônica: AVAILABLE, UNAVAILABLE, EXPIRED, WAITING + lista de sugestões de TLDs alternativos. Engine de Resiliência: hedge paralelo entre o endpoint ajax/avail do registro.br e o proxy BrasilAPI; ambos consomem o mesmo back-end NIC.br, então o hedge cobre instabilidades de borda (Cloudflare/Fastly) sem deriva semântica. Cache curto (10min) porque domínio é recurso que pode ser registrado em segundos — TTL longo arrisca mascarar movimentações reais.',
      params: [
        {
          name: 'dominio',
          type: 'string',
          description: 'Domínio .br canônico com TLD (ex: google.com.br).',
        },
      ],
      headers: {
        'X-Cache': 'MISS',
        'X-Hedged-Winner': 'Registro.br',
        ETag: '"regbr-google.com.br"',
      },
      response: {
        dominio: 'google.com.br',
        status: 'UNAVAILABLE',
        disponivel: false,
        motivo: 'REGISTERED',
        statusPublicacao: 'PUBLISHED',
        sugestoes: ['google.net.br', 'google.app.br'],
        provedor: 'Registro.br',
      },
    },
  ],
  licitacoes: [
    {
      title: 'Custos - Valor Homem/Hora',
      method: 'GET',
      path: '/api/v1/licitacoes/custos-mao-de-obra',
      strategy: 'Mineração Interna + Cache',
      cache: 'Soft: 24h / Hard: 7d',
      providers: ['— (nenhum; dado sintético)'],
      badges: [{ label: 'PLACEHOLDER — dado sintético', tone: 'warning' }],
      description:
        "PLACEHOLDER SINTÉTICO — este endpoint NÃO consulta dado real. Os valores saem de um Random semeado pelo hash de ibge+cbo: são estáveis para a mesma consulta (o que faz parecer dado real em teste), mas são inventados. A resposta declara isso em fonte='SINTETICO' e no campo aviso, e a chamada devolve o header X-Data-Source: synthetic. NÃO use para precificar proposta. Para virar dado real faltam: (1) mapeamento CBO → itens/serviços contratados, inexistente no schema analítico; (2) leitura de valorUnitarioHomologado da fase de resultados do PNCP (já ingerido em participacao); (3) agregação por município do órgão.",
      params: [
        {
          name: 'ibge',
          type: 'string',
          description: 'Código IBGE (7 dígitos).',
        },
        { name: 'cbo', type: 'string', description: 'Código CBO (6 dígitos).' },
      ],
      headers: { 'X-Cache': 'HIT', 'X-Source': 'Internal-Mining' },
      response: {
        codigoIbge: '3550308',
        codigoCbo: '225125',
        valorHomemHoraMedio: 90.0,
        valorHomemHoraMaximo: 126.0,
        dataReferencia: '2026-05',
        fonte: 'SINTETICO',
        aviso:
          'Valores gerados sinteticamente a partir de ibge+cbo — placeholder de desenvolvimento, NÃO derivado de contratos do PNCP. Não usar para precificação de proposta.',
      },
    },
    {
      title: 'Licitações Ativas (Agregação Unificada)',
      method: 'GET',
      path: '/api/v1/licitacoes/ativas',
      strategy: 'Cascata Sequencial + RAC + Normalização de DTO',
      cache: 'Soft: 30m / Hard: 12h (licitacoesAtivas)',
      requires: {
        env: 'GATEWAY_CAPTCHA_SOLVER_KEY',
        label: 'Captcha Key (Opcional)',
        isOptional: true,
      },
      providers: [
        'PNCP — Portal Nacional de Compras Públicas (Oficial)',
        'Licitanet',
        'BNC',
        'BLL',
      ],
      badges: [
        { label: 'PNCP — Fonte Oficial (Lei 14.133/2021)', tone: 'official' },
        { label: 'Contrato Canônico Unificado', tone: 'info' },
      ],
      description:
        "Lista licitações publicadas e em fase de propostas em UM ÚNICO contrato canônico (LicitacaoResumoDTO), combinando o estado dos 4 portais. NOMENCLATURA: o portal federal é o PNCP (slug 'pncp') — 'comprasnet' segue aceito na ENTRADA como alias legado, mas a SAÍDA sempre traz 'pncp'. FILTROS: portal, UF e modalidade delimitam o que o gateway BUSCA nos portais (entram na chave de cache); q, aberturaDe/aberturaAte, valorMin/valorMax, orgao, municipio, sort/order e page/size delimitam o que o consumidor VÊ do que já foi buscado — rodam sobre o agregado cacheado, então refinar o recorte ou virar página NÃO custa round-trip aos portais. PAGINAÇÃO: size default 20, teto 200; 'total' no envelope é a contagem do conjunto filtrado inteiro, não o tamanho da página. Ordenação default por dataAbertura crescente com desempate estável por portal+identificador — sem isso a página 1 seria só PNCP (ordem da cascata). Engine de Resiliência em DUAS camadas: (1) CASCATA SEQUENCIAL — não usa hedge porque a BLL e o BNC são portais sensíveis a martelagem (bloqueiam IPs sob carga); rodar 4 chamadas em paralelo a cada refresh-ahead violaria a quota. A ordem de cascata é PNCP → Licitanet → BNC → BLL (do REST mais barato ao scraping mais pesado). (2) REFRESH-AHEAD CACHE com Soft-TTL 30m e Hard-TTL 12h — chaves quentes (filtros usados por dashboards B2B em tempo de pregão) refrescam em background sem prejudicar o consumidor; cache distribuído via Redis para todos os pods. DEGRADAÇÃO PARCIAL: se um ou dois portais falharem, a resposta ainda é 200 com o array 'portaisFalhos' populado — o ERP/dashboard decide se aceita a parcial ou marca a coleta como incompleta. Filtros por UF no BLL/BNC exigem a configuração de um Captcha Solver (CapSolver/2Captcha), caso contrário o gateway degrada para o scraping da página inicial sem filtros geográficos server-side. 503 só é emitido quando os 4 portais falham simultaneamente e não há cache stale para servir.",
      params: [
        {
          name: 'portal',
          type: 'string',
          description:
            "Restringe a um portal específico: pncp, bll, bnc, licitanet. Default: agrega todos os 4. 'comprasnet' é alias legado de 'pncp'.",
        },
        {
          name: 'uf',
          type: 'string',
          description:
            'UF do órgão promotor (sigla 2 letras, ex: SP, RJ). Aplicado server-side pelos portais que suportam; in-memory nos demais.',
        },
        {
          name: 'modalidade',
          type: 'string',
          description:
            'Modalidade canônica: pregao_eletronico, pregao_presencial, concorrencia, dispensa, inexigibilidade, leilao, concurso, dialogo_competitivo.',
        },
        {
          name: 'q',
          type: 'string',
          description:
            'Busca por palavra-chave em objeto, número, órgão, município e identificador. Case- e acento-insensitive; TODOS os tokens precisam casar (AND). Ex: q=notebook educacao.',
        },
        {
          name: 'aberturaDe',
          type: 'string (ISO-8601)',
          description:
            'Abertura da sessão a partir de. Registros sem dataAbertura publicada são excluídos quando há janela.',
        },
        {
          name: 'aberturaAte',
          type: 'string (ISO-8601)',
          description:
            'Abertura da sessão até. Mesma regra de exclusão de nulos.',
        },
        {
          name: 'valorMin',
          type: 'number',
          description:
            'Valor estimado mínimo em BRL. Exclui licitações sem valor publicado — vários portais omitem a estimativa.',
        },
        {
          name: 'valorMax',
          type: 'number',
          description:
            'Valor estimado máximo em BRL. Mesma regra de exclusão de nulos.',
        },
        {
          name: 'orgao',
          type: 'string',
          description:
            'Nome do órgão promotor — match parcial, acento-insensitive. Ex: orgao=secretaria de educacao.',
        },
        {
          name: 'municipio',
          type: 'string',
          description:
            'Município sede do órgão — match parcial, acento-insensitive. Ex: municipio=aracaju.',
        },
        {
          name: 'sort',
          type: 'string',
          description:
            'Campo de ordenação: abertura (default), encerramento, valor, orgao.',
        },
        {
          name: 'order',
          type: 'string',
          description:
            'Direção: asc (default) ou desc. Registros sem o campo ordenado ficam SEMPRE ao fim, nas duas direções.',
        },
        {
          name: 'page',
          type: 'integer',
          description: 'Índice da página, 0-based. Default 0.',
        },
        {
          name: 'size',
          type: 'integer',
          description:
            'Itens por página. Default 20, teto 200. ATENÇÃO: antes da paginação o endpoint devolvia o agregado inteiro.',
        },
      ],
      headers: {
        'X-Cache': 'HIT',
        'X-Cascade': 'full',
        'X-Total-Count': '47',
        'X-Total-Pages': '3',
        'X-Portais-Respondidos': 'pncp,licitanet,bnc',
        'X-Portais-Falhos': 'bll',
        ETag: '"licitacoes-ativas-SP-pregao_eletronico-v2"',
      },
      response: {
        total: 47,
        pagina: 0,
        tamanho: 20,
        totalPaginas: 3,
        portaisRespondidos: ['pncp', 'licitanet', 'bnc'],
        portaisFalhos: ['bll'],
        coletadoEm: '2026-05-11T13:45:00Z',
        resultados: [
          {
            portal: 'pncp',
            identificador: '00394460000141-2026-1230',
            numero: 'Pregão Eletrônico 123/2026',
            objetoResumido:
              'Aquisição de equipamentos de informática (notebooks, monitores e periféricos) para a Secretaria Municipal de Educação.',
            modalidade: 'pregao_eletronico',
            uf: 'SP',
            orgao: {
              nome: 'PREFEITURA DO MUNICÍPIO DE SÃO PAULO',
              uasg: '925000',
              cnpj: '46395000000139',
              municipio: 'São Paulo',
              uf: 'SP',
            },
            dataAbertura: '2026-06-15T13:00:00Z',
            dataEncerramento: '2026-06-15T18:00:00Z',
            valorEstimado: 245000.0,
            urlOriginal:
              'https://pncp.gov.br/app/editais/46395000000139/2026/1230',
          },
          {
            portal: 'licitanet',
            identificador: 'PR-2026-08823',
            numero: 'PE 88/2026',
            objetoResumido:
              'Registro de preços para fornecimento de material escolar para a rede municipal de ensino.',
            modalidade: 'pregao_eletronico',
            uf: 'PR',
            orgao: {
              nome: 'MUNICÍPIO DE CURITIBA',
              cnpj: '76417005000186',
              municipio: 'Curitiba',
              uf: 'PR',
            },
            dataAbertura: '2026-06-20T14:00:00Z',
            dataEncerramento: '2026-06-20T17:30:00Z',
            valorEstimado: 87320.5,
            urlOriginal: 'https://app.licitanet.com.br/processo/PR-2026-08823',
          },
        ],
      },
    },
    {
      title: 'Detalhe de Licitação (Itens + Anexos + Datas-marco)',
      method: 'GET',
      path: '/api/v1/licitacoes/{portal}/{identificador}',
      strategy: 'Single-Provider + RAC + Normalização de DTO',
      cache: 'Soft: 2h / Hard: 12h (licitacoesDetalhe)',
      requires: {
        env: 'GATEWAY_CAPTCHA_SOLVER_KEY',
        label: 'Captcha Key (Opcional)',
        isOptional: true,
      },
      providers: [
        'PNCP (inclui ComprasNet federal)',
        'Licitanet',
        'BNC',
        'BLL (Jsoup)',
      ],
      badges: [{ label: 'Contrato Canônico Estendido', tone: 'info' }],
      description:
        "Resolve um edital específico no portal indicado e devolve o contrato canônico EXPANDIDO: itens/lotes com quantidade, unidade, código de catálogo (CATSER/CATMAT no caso federal), valor estimado e flag ME/EPP; anexos (edital, termo de referência, planilha de quantitativos) com URL absoluta no portal; datas-marco (publicação, abertura, encerramento) já normalizadas em UTC; rótulo BRUTO da modalidade preservado em modalidadeOriginal — útil para casos como 'Pregão Eletrônico — SRP' ou 'Reabertura' que o normalizador dobra em PREGAO_ELETRONICO mas o cliente final pode querer ver intacto. Identificador segue o padrão exposto na listagem: para o PNCP, formato '{cnpjOrgao}-{ano}-{sequencial}' (ex: 00394460000141-2026-1230); para BLL/BNC/Licitanet, slug interno do portal. Em caso de portal fora ou Circuit Breaker aberto, devolve 503 ProblemDetail (RFC 7807) com o providerName em problem.provider e traceId para correlação no Grafana. Captcha Solver opcional melhora a taxa de sucesso no BLL/BNC. 404 determinístico quando o portal responde mas o identificador não existe — distingue 'não localizado' de 'não pude verificar'.",
      params: [
        {
          name: 'portal',
          type: 'string',
          description:
            "Slug do portal de origem: pncp, bll, bnc, licitanet ('comprasnet' aceito como alias legado).",
        },
        {
          name: 'identificador',
          type: 'string',
          description:
            'Identificador interno do portal (ver campo identificador na listagem).',
        },
      ],
      headers: {
        'X-Cache': 'MISS',
        'X-Source': 'PNCP-ComprasNet',
        'X-Provider-Latency-Ms': '412',
        ETag: '"licit-pncp-00394460000141-2026-1230"',
      },
      response: {
        portal: 'pncp',
        identificador: '00394460000141-2026-1230',
        numero: 'Pregão Eletrônico 123/2026',
        objeto:
          'Aquisição de equipamentos de informática (notebooks, monitores e periféricos) para a Secretaria Municipal de Educação, conforme especificações técnicas constantes no Anexo I do edital.',
        modalidade: 'pregao_eletronico',
        modalidadeOriginal: 'Pregão Eletrônico — SRP',
        uf: 'SP',
        orgao: {
          nome: 'PREFEITURA DO MUNICÍPIO DE SÃO PAULO',
          uasg: '925000',
          cnpj: '46395000000139',
          identificadorPortal: '00394460000141-2026-1230',
          municipio: 'São Paulo',
          uf: 'SP',
        },
        dataAbertura: '2026-06-15T13:00:00Z',
        dataEncerramento: '2026-06-15T18:00:00Z',
        dataPublicacao: '2026-05-11T11:30:00Z',
        valorEstimado: 245000.0,
        urlOriginal: 'https://pncp.gov.br/app/editais/46395000000139/2026/1230',
        situacao: 'PUBLICADO',
        itens: [
          {
            numero: 1,
            descricao:
              'Notebook corporativo, processador 8 núcleos, 16GB RAM, SSD 512GB, tela 14" Full HD, garantia 36 meses',
            quantidade: 120,
            unidade: 'UND',
            codigoCatalogo: '150188',
            valorUnitarioEstimado: 5800.0,
            valorTotalEstimado: 696000.0,
            exclusivoMeEpp: false,
          },
          {
            numero: 2,
            descricao:
              'Monitor LED 24" Full HD, entradas HDMI e DisplayPort, ajuste de altura, garantia 24 meses',
            quantidade: 240,
            unidade: 'UND',
            codigoCatalogo: '150189',
            valorUnitarioEstimado: 1250.0,
            valorTotalEstimado: 300000.0,
            exclusivoMeEpp: true,
          },
        ],
        anexos: [
          {
            titulo: 'Edital Pregão Eletrônico 123-2026',
            url: 'https://pncp.gov.br/app/editais/46395000000139/2026/1230/edital.pdf',
            contentType: 'application/pdf',
            tamanhoBytes: 524288,
          },
          {
            titulo: 'Termo de Referência — Anexo I',
            url: 'https://pncp.gov.br/app/editais/46395000000139/2026/1230/anexo-i.pdf',
            contentType: 'application/pdf',
            tamanhoBytes: 287456,
          },
        ],
      },
    },
    {
      title: 'Prospecção de Empresas (Inteligência B2B / CRM)',
      method: 'GET',
      path: '/api/v1/inteligencia/prospeccao',
      strategy:
        'Materialized View (mv_prospeccao) + Filtros Dinâmicos + Paginação',
      cache: 'Read-model Postgres (REFRESH CONCURRENTLY pós-ETL / cron 5m)',
      requires: {
        env: 'GATEWAY_LIC_INTEL_ENABLED',
        label: 'Módulo Inteligência (Postgres dedicado)',
        isOptional: true,
      },
      providers: [
        'PNCP — Fase de Resultados/Homologação',
        'cadastral/cnpj (enriquecimento CNAE/IBGE)',
      ],
      badges: [
        { label: 'PNCP — Fonte Oficial (Lei 14.133/2021)', tone: 'official' },
        { label: 'Lead-gen B2B — Integração CRM', tone: 'info' },
        { label: 'Requer Postgres + ETL', tone: 'info' },
      ],
      description:
        "Motor de prospecção do CerneBR: cruza as empresas VENCEDORAS/participantes com a face do EDITAL (setor, cidade/UF do órgão, modalidade, janela de resultado, faixa de valor, papel) E a face da EMPRESA (ramo/CNAE por prefixo, UF, município). Agrega por empresa (qtde de participações, valor total homologado, última data) e responde paginado — pronto para um CRM prospectar leads B2B. Responde perguntas como: 'quais empresas venceram licitações do setor de Educação em Aracaju?'. ARQUITETURA: diferente do restante do gateway (federação ao vivo), este domínio é um STORE ANALÍTICO PERSISTENTE — um PostgreSQL DEDICADO (não o SQLite dos catálogos) alimentado por um ETL que ingere a fase de RESULTADOS do PNCP (onde finalmente existem os CNPJs de fornecedor; o gateway de editais ativos só vê o órgão comprador). As consultas rodam sobre a materialized view mv_prospeccao (joins pré-computados; REFRESH CONCURRENTLY pós-ETL e a cada 5min — não trava leituras). ENRIQUECIMENTO ASSÍNCRONO: a ingestão grava só o STUB da empresa (CNPJ + razão) para ser rápida; um worker de backfill rate-limited preenche CNAE/IBGE em background respeitando a quota dos providers de CNPJ. CONSEQUÊNCIA: logo após uma ingestão os campos cnaePrincipal/uf/municipioIbge/porte podem vir AUSENTES (omitidos do JSON por @JsonInclude(NON_NULL)) e vão aparecendo conforme o worker drena a fila. DEPLOY: o módulo é OPT-IN — só liga com GATEWAY_LIC_INTEL_ENABLED=true; o docker compose sobe o serviço 'db' (Postgres 16 + pg_trgm) automaticamente junto do gateway. AVISO: a API pública do PNCP é instável (janelas de 5xx/timeout) — o ETL é fail-soft (nunca derruba o boot) e retoma na próxima janela.",
      params: [
        {
          name: 'setor',
          type: 'string',
          description:
            'Setor macro do edital: SAUDE, EDUCACAO, CONSTRUCAO, COMERCIO, TECNOLOGIA, TRANSPORTE, ALIMENTACAO, ADMINISTRACAO_PUBLICA, OUTROS.',
        },
        {
          name: 'municipioOrgao',
          type: 'string',
          description:
            'Código IBGE (7 dígitos) do município do órgão comprador. Ex: 2800308 (Aracaju).',
        },
        {
          name: 'ufOrgao',
          type: 'string',
          description: 'UF do órgão (sigla 2 letras).',
        },
        {
          name: 'modalidade',
          type: 'string',
          description: 'Modalidade (match parcial, ex: "Pregão").',
        },
        {
          name: 'papel',
          type: 'string',
          description:
            'Papel da empresa: HOMOLOGADO, VENCEDOR, PROPONENTE, HABILITADO, DESCLASSIFICADO.',
        },
        {
          name: 'dataDe',
          type: 'string',
          description: 'Data do resultado a partir de (ISO-8601 UTC).',
        },
        {
          name: 'dataAte',
          type: 'string',
          description: 'Data do resultado até (ISO-8601 UTC).',
        },
        {
          name: 'valorMin',
          type: 'string',
          description: 'Valor homologado mínimo (BRL).',
        },
        {
          name: 'valorMax',
          type: 'string',
          description: 'Valor homologado máximo (BRL).',
        },
        {
          name: 'cnaeEmpresa',
          type: 'string',
          description:
            'Ramo da empresa — CNAE por prefixo (divisão/grupo/subclasse), ex: 46 ou 4645.',
        },
        { name: 'ufEmpresa', type: 'string', description: 'UF da empresa.' },
        {
          name: 'municipioEmpresa',
          type: 'string',
          description: 'Código IBGE do município da empresa.',
        },
        {
          name: 'page',
          type: 'string',
          description: 'Página (0-based). Default 0.',
        },
        {
          name: 'size',
          type: 'string',
          description: 'Tamanho da página (default 20, máx 200).',
        },
      ],
      headers: {
        'X-Module': 'licitacoes-inteligencia',
        'X-Read-Model': 'mv_prospeccao',
      },
      response: {
        conteudo: [
          {
            cnpj: '52488349000118',
            razaoSocial: 'SUBMED PRODUTOS HOSPITALARES LTDA',
            cnaePrincipal: '4645101',
            porte: 'EPP',
            uf: 'SE',
            municipioIbge: '2800308',
            qtdParticipacoes: 3,
            valorTotalHomologado: 151987.5,
            ultimaParticipacao: '2026-06-02T03:00:00Z',
          },
          {
            cnpj: '11460798000170',
            razaoSocial: 'VERDE PLANEJAMENTOS E SERVICOS LTDA',
            qtdParticipacoes: 1,
            valorTotalHomologado: 36390.0,
            ultimaParticipacao: '2026-06-11T03:00:00Z',
          },
        ],
        pagina: 0,
        tamanho: 2,
        total: 8,
        totalPaginas: 4,
      },
    },
    {
      title: 'Participantes de uma Licitação (Mapeamento Bidirecional)',
      method: 'GET',
      path: '/api/v1/licitacoes/{portal}/{identificador}/empresas',
      strategy: 'Lookup direto por chave (tabelas base, dado fresco)',
      cache: 'Sem cache — leitura indexada (ix_part_licitacao)',
      requires: {
        env: 'GATEWAY_LIC_INTEL_ENABLED',
        label: 'Módulo Inteligência (Postgres dedicado)',
        isOptional: true,
      },
      providers: ['PNCP — Fase de Resultados/Homologação'],
      badges: [{ label: 'Mapeamento Bidirecional', tone: 'info' }],
      description:
        'Dado um edital, lista todas as empresas participantes/vencedoras. Retorna UMA LINHA POR ITEM — uma empresa pode vencer vários itens do mesmo certame, então o mesmo CNPJ pode aparecer múltiplas vezes com itemSequencial e valorHomologado distintos. Consulta as tabelas base (não a materialized view) para entregar dado sempre fresco logo após a ingestão. Os campos cnaePrincipal/uf/municipioIbge seguem o enriquecimento assíncrono (podem vir ausentes até o worker preencher). Requer o módulo de Inteligência ligado (Postgres dedicado).',
      params: [
        {
          name: 'portal',
          type: 'string',
          description:
            "Slug do portal: pncp, bll, bnc, licitanet ('comprasnet' aceito como alias legado).",
        },
        {
          name: 'identificador',
          type: 'string',
          description:
            'Identificador do edital no formato {cnpjOrgao}-{ano}-{sequencial}. Ex: 10439192000190-2026-32.',
        },
      ],
      headers: { 'X-Module': 'licitacoes-inteligencia' },
      response: [
        {
          cnpj: '52488349000118',
          razaoSocial: 'SUBMED PRODUTOS HOSPITALARES LTDA',
          cnaePrincipal: '4645101',
          porte: 'EPP',
          uf: 'SE',
          municipioIbge: '2800308',
          papel: 'HOMOLOGADO',
          itemSequencial: 601,
          valorHomologado: 144690.0,
          dataResultado: '2026-06-02T03:00:00Z',
        },
        {
          cnpj: '06886136000127',
          razaoSocial: 'MEDCOM COMERCIO REPRESENTACOES E SERVICOS LTDA',
          papel: 'HOMOLOGADO',
          itemSequencial: 501,
          valorHomologado: 19500.0,
          dataResultado: '2026-06-02T03:00:00Z',
        },
      ],
    },
    {
      title:
        'Histórico de Participações de uma Empresa (Mapeamento Bidirecional)',
      method: 'GET',
      path: '/api/v1/empresas/{cnpj}/licitacoes',
      strategy: 'Lookup direto por chave + agregação por edital (tabelas base)',
      cache: 'Sem cache — leitura indexada (ix_part_empresa)',
      requires: {
        env: 'GATEWAY_LIC_INTEL_ENABLED',
        label: 'Módulo Inteligência (Postgres dedicado)',
        isOptional: true,
      },
      providers: ['PNCP — Fase de Resultados/Homologação'],
      badges: [{ label: 'Mapeamento Bidirecional', tone: 'info' }],
      description:
        'Dado um CNPJ, lista todas as licitações em que a empresa participou — o lado inverso de /v1/licitacoes/{portal}/{identificador}/empresas. Retorna UMA LINHA POR EDITAL com os itens agregados (qtdItens, valorTotalHomologado). O CNPJ pode vir com ou sem máscara — é normalizado para 14 dígitos. Consulta as tabelas base (dado fresco). Requer o módulo de Inteligência ligado (Postgres dedicado).',
      params: [
        {
          name: 'cnpj',
          type: 'string',
          description:
            'CNPJ da empresa (com ou sem máscara; normalizado para 14 dígitos). Ex: 62232290000156.',
        },
      ],
      headers: { 'X-Module': 'licitacoes-inteligencia' },
      response: [
        {
          portal: 'pncp',
          identificador: '50686322000104-2026-25',
          numero: 'DV0368',
          objeto:
            'CONTRATAÇÃO DE EMPRESA ESPECIALIZADA NA MANUTENÇÃO DE EQUIPAMENTOS ELETRÔNICOS',
          setor: 'OUTROS',
          modalidade: 'Dispensa',
          orgaoUf: 'SE',
          orgaoMunicipioIbge: '2800308',
          orgaoMunicipioNome: 'Aracaju',
          papel: 'HOMOLOGADO',
          qtdItens: 1,
          valorTotalHomologado: 36420.0,
          dataResultado: '2026-06-02T03:00:00Z',
        },
      ],
    },
  ],
};
