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
  BookOpen
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

const domains = [
  { id: "cadastral", name: "Cadastral", icon: Database, color: "text-blue-400" },
  { id: "financeiro", name: "Financeiro", icon: CreditCard, color: "text-emerald-400" },
  { id: "veicular", name: "Veicular", icon: Truck, color: "text-orange-400" },
  { id: "fiscal", name: "Fiscal", icon: FileCode, color: "text-purple-400" },
  { id: "juridico", name: "Jurídico", icon: Scale, color: "text-red-400" },
  { id: "saude", name: "Saúde", icon: Activity, color: "text-pink-400" },
  { id: "operacional", name: "Operacional", icon: Globe, color: "text-cyan-400" },
];

const endpoints = {
  cadastral: [
    {
      method: "GET",
      path: "/v1/cadastral/cep/{cep}",
      description: "Consulta de endereços completos a partir do CEP com fallback em múltiplos provedores (Correios, ViaCEP, OpenStreetMap).",
      params: [
        { name: "cep", type: "string", description: "O CEP a ser consultado (apenas números)." }
      ],
      response: {
        cep: "01001000",
        logradouro: "Praça da Sé",
        complemento: "lado ímpar",
        bairro: "Sé",
        localidade: "São Paulo",
        uf: "SP",
        ibge: "3550308"
      }
    },
    {
      method: "GET",
      path: "/v1/cadastral/cnpj/{cnpj}",
      description: "Retorna os dados cadastrais da empresa na Receita Federal, incluindo QSA e atividades econômicas.",
      params: [
        { name: "cnpj", type: "string", description: "CNPJ da empresa (apenas números)." }
      ],
      response: {
        cnpj: "00000000000191",
        razao_social: "BANCO DO BRASIL SA",
        nome_fantasia: "DIRECAO GERAL",
        situacao_cadastral: "ATIVA",
        cnae_principal: { codigo: 6422100, descricao: "Bancos múltiplos, com carteira comercial" }
      }
    }
  ],
  financeiro: [
    {
      method: "GET",
      path: "/v1/financeiro/taxas/{sigla}",
      description: "Consulta de taxas financeiras (SELIC, CDI, IPCA) em tempo real.",
      params: [
        { name: "sigla", type: "string", description: "Sigla da taxa (ex: selic, cdi)." }
      ],
      response: {
        nome: "SELIC",
        valor: 10.75,
        data_referencia: "2026-05-10"
      }
    }
  ],
  veicular: [
    {
      method: "GET",
      path: "/v1/veicular/fipe/preco/{codigoFipe}/{anoModelo}",
      description: "Retorna o preço médio de veículos de acordo com a Tabela Fipe.",
      params: [
        { name: "codigoFipe", type: "string", description: "Código Fipe do veículo." },
        { name: "anoModelo", type: "string", description: "Ano do modelo (ex: 2023-1)." }
      ],
      response: {
        valor: "R$ 85.430,00",
        marca: "Toyota",
        modelo: "Corolla GLi 1.8 Flex 16V Aut.",
        ano_modelo: 2023,
        combustivel: "Gasolina",
        codigo_fipe: "001234-5",
        mes_referencia: "maio de 2026"
      }
    }
  ]
};

export default function DocsPage() {
  const [selectedDomain, setSelectedDomain] = useState("cadastral");

  return (
    <div className="flex min-h-screen bg-background pt-16">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/5 bg-black/20 hidden lg:block fixed h-full">
        <div className="p-6">
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Buscar docs..." 
              className="pl-9 bg-white/5 border-white/10 text-sm h-9"
            />
          </div>
          
          <nav className="space-y-1">
            <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-4 px-2">
              Domínios de API
            </div>
            {domains.map((domain) => (
              <button
                key={domain.id}
                onClick={() => setSelectedDomain(domain.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all ${
                  selectedDomain === domain.id 
                    ? "bg-primary/10 text-primary font-bold" 
                    : "text-muted-foreground hover:bg-white/5 hover:text-white"
                }`}
              >
                <domain.icon className={`w-4 h-4 ${domain.color}`} />
                {domain.name}
              </button>
            ))}
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 p-8 lg:p-12">
        <div className="max-w-6xl mx-auto">
          <header className="mb-12">
            <div className="flex items-center gap-2 text-primary mb-4">
              <BookOpen className="w-5 h-5" />
              <span className="text-sm font-mono font-bold uppercase tracking-widest">Documentação Técnica</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tighter mb-4 capitalize">
              {selectedDomain} API
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl">
              Explore os endpoints do domínio {selectedDomain}. Todos os requests utilizam Hedged Requests para garantir latência mínima.
            </p>
          </header>

          <Separator className="bg-white/5 mb-12" />

          <div className="space-y-24">
            {endpoints[selectedDomain as keyof typeof endpoints]?.map((endpoint, i) => (
              <div key={i} className="grid grid-cols-1 xl:grid-cols-2 gap-12 items-start">
                {/* Left: Description */}
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <Badge className={`font-mono text-xs ${
                      endpoint.method === "GET" ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" : "bg-blue-500/10 text-blue-500 border-blue-500/20"
                    }`}>
                      {endpoint.method}
                    </Badge>
                    <code className="text-sm font-mono text-white/80 bg-white/5 px-2 py-1 rounded">
                      {endpoint.path}
                    </code>
                  </div>
                  
                  <h3 className="text-2xl font-bold mb-4 tracking-tight">Consultar {endpoint.path.split('/').pop()?.replace('{', '').replace('}', '').toUpperCase()}</h3>
                  <p className="text-muted-foreground mb-8 leading-relaxed">
                    {endpoint.description}
                  </p>

                  <div className="space-y-6">
                    <div className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Parâmetros</div>
                    <div className="border border-white/5 rounded-xl overflow-hidden">
                      <table className="w-full text-sm text-left">
                        <thead className="bg-white/5 text-muted-foreground font-medium">
                          <tr>
                            <th className="px-4 py-2">Nome</th>
                            <th className="px-4 py-2">Tipo</th>
                            <th className="px-4 py-2">Descrição</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {endpoint.params.map((param, pi) => (
                            <tr key={pi}>
                              <td className="px-4 py-3 font-mono text-primary">{param.name}</td>
                              <td className="px-4 py-3 text-muted-foreground">{param.type}</td>
                              <td className="px-4 py-3 text-gray-400">{param.description}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* Right: Code Reference */}
                <div className="sticky top-24">
                  <Card className="bg-[#0d0d0d] border-white/10 overflow-hidden shadow-2xl">
                    <CardHeader className="px-6 py-4 border-b border-white/5 bg-white/5 flex flex-row items-center justify-between space-y-0">
                      <div className="flex items-center gap-2">
                        <Terminal className="w-4 h-4 text-primary" />
                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Example Response</span>
                      </div>
                      <Button size="icon" variant="ghost" className="h-8 w-8 hover:text-primary transition-colors">
                        <Copy className="w-4 h-4" />
                      </Button>
                    </CardHeader>
                    <CardContent className="p-6">
                      <pre className="text-sm font-mono leading-relaxed overflow-x-auto text-emerald-400">
                        <code>{JSON.stringify(endpoint.response, null, 2)}</code>
                      </pre>
                    </CardContent>
                  </Card>
                  
                  <div className="mt-4 flex items-center justify-between px-2">
                    <div className="flex items-center gap-2 text-[10px] font-mono text-muted-foreground uppercase">
                      <ChevronRight className="w-3 h-3 text-primary" />
                      Status: <span className="text-emerald-500">200 OK</span>
                    </div>
                    <div className="text-[10px] font-mono text-muted-foreground">
                      LATENCY: 42ms
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            {(!endpoints[selectedDomain as keyof typeof endpoints] || endpoints[selectedDomain as keyof typeof endpoints].length === 0) && (
              <div className="py-20 text-center border border-dashed border-white/10 rounded-2xl">
                <Shield className="w-12 h-12 text-muted-foreground/20 mx-auto mb-4" />
                <h4 className="text-lg font-bold text-muted-foreground">Documentação em breve</h4>
                <p className="text-sm text-muted-foreground/60">Estamos finalizando a documentação técnica para este domínio.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
