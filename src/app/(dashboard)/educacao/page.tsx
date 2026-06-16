import React, { Suspense } from 'react';
import { fetchEducacionalDashboard } from '@/lib/api/educacional';
import { EducationDashboard } from '@/components/educacao/EducationDashboard';

// Forçamos a renderização dinâmica pois os dados podem mudar frequentemente
export const dynamic = 'force-dynamic';

export default async function EducacaoPage({
  searchParams,
}: {
  searchParams: { uf?: string; ibgeUfId?: string };
}) {
  // Padrão de demonstração para a UF de SP (Código IBGE 35)
  const uf = searchParams.uf || 'SP';
  const ibgeUfId = searchParams.ibgeUfId || '35';

  // Busca os dados do backend Java
  const dashboardData = await fetchEducacionalDashboard(uf, ibgeUfId);

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">
          Painel Educacional - {uf}
        </h2>
        <div className="flex items-center space-x-2">
          {/* Futuro: Seletor de UF para recarregar com outra query */}
          <span className="text-sm text-gray-500">
            Fontes: INEP (Censo Escolar) & IBGE (PNAD)
          </span>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="p-12 text-center">
            Carregando indicadores cruzados...
          </div>
        }
      >
        <EducationDashboard data={dashboardData} />
      </Suspense>
    </div>
  );
}
