export interface Cruzamento {
  titulo: string;
  descricao: string;
  severidade: 'ALTA' | 'MEDIA' | 'BAIXA';
}

export interface EducacionalDashboardResponse {
  uf: string;
  pnad: {
    taxaAnalfabetismo: number;
    mediaAnosEstudo: number;
    taxaFrequenciaEscolar: number;
  };
  censo: {
    totalEscolas: number;
    totalMatriculas: number;
    totalDocentes: number;
    idebMedio: number;
  };
  fluxo: {
    taxaAprovacao: number;
    taxaReprovacao: number;
    taxaEvasao: number;
    distorcaoIdadeSerie: number;
  };
  infraestrutura: {
    percentualAcessoInternet: number;
    percentualLaboratorios: number;
    percentualAcessibilidade: number;
  };
  enemSuperior: {
    notaMediaEnem: number;
    totalMatriculasSuperior: number;
    concluintesSuperior: number;
  };
  fnde: {
    valorPnae: number;
    valorPnate: number;
    valorPdde: number;
  };
  contexto: {
    taxaJovensNemNem: number;
    percentualSuperiorCompleto: number;
    percentualFundamentalIncompleto: number;
  };
  insights: Cruzamento[];
}

export async function fetchEducacionalDashboard(
  uf: string,
  ibgeUfId: string
): Promise<EducacionalDashboardResponse> {
  // Chamada para o backend GatewayNacional
  // Usando um endpoint absoluto ou relativo dependendo da config do Next
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8081';
  const res = await fetch(
    `${baseUrl}/api/v1/educacional/dashboard?uf=${uf}&ibgeUfId=${ibgeUfId}`,
    {
      cache: 'no-store',
    }
  );

  if (!res.ok) {
    throw new Error(`Failed to fetch educacional data: ${res.statusText}`);
  }

  return res.json();
}
