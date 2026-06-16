import React from 'react';
import {
  BookOpen,
  GraduationCap,
  School,
  Users,
  AlertTriangle,
  Wifi,
  Monitor,
  ShieldCheck,
  DollarSign,
  Activity,
  TrendingDown,
  TrendingUp,
  Book,
} from 'lucide-react';
import { EducacionalDashboardResponse } from '@/lib/api/educacional';

export function EducationDashboard({
  data,
}: {
  data: EducacionalDashboardResponse;
}) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  return (
    <div className="animate-in fade-in space-y-8 duration-500">
      {/* HEADER STATS (Bento Grid Top) */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-shadow hover:shadow-md dark:border-gray-700 dark:bg-gray-800">
          <div className="mb-4 flex items-center space-x-3">
            <div className="rounded-xl bg-red-100 p-2.5 text-red-600 dark:bg-red-900/50 dark:text-red-400">
              <BookOpen size={24} />
            </div>
            <h3 className="font-semibold text-gray-700 dark:text-gray-200">
              Analfabetismo
            </h3>
          </div>
          <p className="text-4xl font-bold tracking-tight">
            {data.pnad.taxaAnalfabetismo}%
          </p>
          <p className="mt-2 text-sm font-medium text-gray-500">
            Taxa (IBGE PNAD)
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-shadow hover:shadow-md dark:border-gray-700 dark:bg-gray-800">
          <div className="mb-4 flex items-center space-x-3">
            <div className="rounded-xl bg-blue-100 p-2.5 text-blue-600 dark:bg-blue-900/50 dark:text-blue-400">
              <GraduationCap size={24} />
            </div>
            <h3 className="font-semibold text-gray-700 dark:text-gray-200">
              Frequência
            </h3>
          </div>
          <p className="text-4xl font-bold tracking-tight">
            {data.pnad.taxaFrequenciaEscolar}%
          </p>
          <p className="mt-2 text-sm font-medium text-gray-500">
            Escolarização (IBGE PNAD)
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-shadow hover:shadow-md dark:border-gray-700 dark:bg-gray-800">
          <div className="mb-4 flex items-center space-x-3">
            <div className="rounded-xl bg-green-100 p-2.5 text-green-600 dark:bg-green-900/50 dark:text-green-400">
              <School size={24} />
            </div>
            <h3 className="font-semibold text-gray-700 dark:text-gray-200">
              Escolas
            </h3>
          </div>
          <p className="text-4xl font-bold tracking-tight">
            {data.censo.totalEscolas.toLocaleString()}
          </p>
          <p className="mt-2 text-sm font-medium text-gray-500">
            Total Ativas (INEP)
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-shadow hover:shadow-md dark:border-gray-700 dark:bg-gray-800">
          <div className="mb-4 flex items-center space-x-3">
            <div className="rounded-xl bg-purple-100 p-2.5 text-purple-600 dark:bg-purple-900/50 dark:text-purple-400">
              <Users size={24} />
            </div>
            <h3 className="font-semibold text-gray-700 dark:text-gray-200">
              Matrículas
            </h3>
          </div>
          <p className="text-4xl font-bold tracking-tight">
            {data.censo.totalMatriculas.toLocaleString()}
          </p>
          <p className="mt-2 text-sm font-medium text-gray-500">
            Alunos (INEP)
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* FLUXO E DESEMPENHO */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm lg:col-span-2 dark:border-gray-700 dark:bg-gray-800">
          <div className="mb-6 flex items-center space-x-3">
            <Activity className="text-indigo-500" size={26} />
            <h3 className="text-xl font-bold">Fluxo e Desempenho Escolar</h3>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-lg bg-gray-50 p-3 dark:bg-gray-700/30">
                <span className="font-medium text-gray-600 dark:text-gray-400">
                  IDEB Médio
                </span>
                <span className="text-lg font-bold">
                  {data.censo.idebMedio.toFixed(1)}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-gray-50 p-3 dark:bg-gray-700/30">
                <span className="font-medium text-gray-600 dark:text-gray-400">
                  Taxa de Aprovação
                </span>
                <span className="font-bold text-green-600">
                  {data.fluxo.taxaAprovacao}%
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-gray-50 p-3 dark:bg-gray-700/30">
                <span className="font-medium text-gray-600 dark:text-gray-400">
                  Distorção Idade-Série
                </span>
                <span className="font-bold text-orange-500">
                  {data.fluxo.distorcaoIdadeSerie}%
                </span>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-lg bg-gray-50 p-3 dark:bg-gray-700/30">
                <span className="font-medium text-gray-600 dark:text-gray-400">
                  Nota Média ENEM
                </span>
                <span className="text-lg font-bold">
                  {data.enemSuperior.notaMediaEnem.toFixed(1)}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-gray-50 p-3 dark:bg-gray-700/30">
                <span className="font-medium text-gray-600 dark:text-gray-400">
                  Matrículas Superior
                </span>
                <span className="font-bold text-blue-600">
                  {data.enemSuperior.totalMatriculasSuperior.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-gray-50 p-3 dark:bg-gray-700/30">
                <span className="font-medium text-gray-600 dark:text-gray-400">
                  Taxa de Evasão
                </span>
                <span className="font-bold text-red-500">
                  {data.fluxo.taxaEvasao}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* INSIGHTS */}
        <div className="row-span-2 rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-900 to-slate-800 p-6 text-white shadow-lg">
          <h3 className="mb-6 flex items-center space-x-2 text-xl font-bold">
            <AlertTriangle className="text-yellow-400" />
            <span>Insights Inteligentes</span>
          </h3>
          {data.insights.length > 0 ? (
            <div className="space-y-4">
              {data.insights.map((insight, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl border p-4 backdrop-blur-sm ${
                    insight.severidade === 'ALTA'
                      ? 'border-red-500/50 bg-red-900/40'
                      : insight.severidade === 'MEDIA'
                        ? 'border-yellow-500/50 bg-yellow-900/40'
                        : 'border-green-500/50 bg-green-900/40'
                  }`}
                >
                  <h4
                    className={`flex items-center space-x-2 font-semibold ${
                      insight.severidade === 'ALTA'
                        ? 'text-red-300'
                        : insight.severidade === 'MEDIA'
                          ? 'text-yellow-300'
                          : 'text-green-300'
                    }`}
                  >
                    <span>{insight.titulo}</span>
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {insight.descricao}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-8 text-center text-slate-400">
              Nenhum insight crítico no momento.
            </p>
          )}
        </div>

        {/* INFRAESTRUTURA E CONTEXTO SOCIOECONOMICO */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <h3 className="mb-5 flex items-center space-x-2 text-lg font-bold">
            <Wifi className="text-teal-500" size={22} />
            <span>Infraestrutura Escolar</span>
          </h3>
          <div className="space-y-4">
            <div>
              <div className="mb-1 flex justify-between text-sm">
                <span className="font-medium text-gray-700 dark:text-gray-300">
                  Acesso à Internet
                </span>
                <span className="font-bold">
                  {data.infraestrutura.percentualAcessoInternet}%
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-gray-200 dark:bg-gray-700">
                <div
                  className="h-2 rounded-full bg-teal-500"
                  style={{
                    width: `${data.infraestrutura.percentualAcessoInternet}%`,
                  }}
                ></div>
              </div>
            </div>
            <div>
              <div className="mb-1 flex justify-between text-sm">
                <span className="font-medium text-gray-700 dark:text-gray-300">
                  Laboratórios de Ciências
                </span>
                <span className="font-bold">
                  {data.infraestrutura.percentualLaboratorios}%
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-gray-200 dark:bg-gray-700">
                <div
                  className="h-2 rounded-full bg-blue-500"
                  style={{
                    width: `${data.infraestrutura.percentualLaboratorios}%`,
                  }}
                ></div>
              </div>
            </div>
            <div>
              <div className="mb-1 flex justify-between text-sm">
                <span className="font-medium text-gray-700 dark:text-gray-300">
                  Acessibilidade (PCD)
                </span>
                <span className="font-bold">
                  {data.infraestrutura.percentualAcessibilidade}%
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-gray-200 dark:bg-gray-700">
                <div
                  className="h-2 rounded-full bg-purple-500"
                  style={{
                    width: `${data.infraestrutura.percentualAcessibilidade}%`,
                  }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <h3 className="mb-5 flex items-center space-x-2 text-lg font-bold">
            <DollarSign className="text-emerald-500" size={22} />
            <span>Repasses FNDE</span>
          </h3>
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3 dark:border-emerald-800/50 dark:bg-emerald-900/20">
              <p className="text-xs font-semibold text-emerald-600 uppercase dark:text-emerald-400">
                Merenda Escolar (PNAE)
              </p>
              <p className="mt-1 text-xl font-bold text-gray-800 dark:text-gray-100">
                {formatCurrency(data.fnde.valorPnae)}
              </p>
            </div>
            <div className="rounded-xl border border-blue-100 bg-blue-50 p-3 dark:border-blue-800/50 dark:bg-blue-900/20">
              <p className="text-xs font-semibold text-blue-600 uppercase dark:text-blue-400">
                Transporte (PNATE)
              </p>
              <p className="mt-1 text-xl font-bold text-gray-800 dark:text-gray-100">
                {formatCurrency(data.fnde.valorPnate)}
              </p>
            </div>
            <div className="rounded-xl border border-amber-100 bg-amber-50 p-3 dark:border-amber-800/50 dark:bg-amber-900/20">
              <p className="text-xs font-semibold text-amber-600 uppercase dark:text-amber-400">
                Manutenção (PDDE)
              </p>
              <p className="mt-1 text-xl font-bold text-gray-800 dark:text-gray-100">
                {formatCurrency(data.fnde.valorPdde)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
