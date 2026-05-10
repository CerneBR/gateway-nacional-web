import Image from "next/image";

export default function Home() {
  return (
    <div className="relative isolate">
      {/* Background Gradient Effect */}
      <div
        className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80"
        aria-hidden="true"
      >
        <div
          className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-emerald-500 to-blue-600 opacity-20 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]"
          style={{
            clipPath:
              'polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)',
          }}
        />
      </div>

      <section className="mx-auto max-w-7xl px-6 py-24 sm:py-32 lg:flex lg:items-center lg:gap-x-10 lg:px-8 lg:py-40">
        <div className="mx-auto max-w-2xl lg:mx-0 lg:flex-auto">
          <div className="flex">
            <div className="relative rounded-full px-3 py-1 text-sm leading-6 text-emerald-500 ring-1 ring-white/10 hover:ring-white/20 transition-all duration-300">
              <span className="font-semibold">Lançamento:</span> Infraestrutura Nacional de APIs v1.0{" "}
              <a href="#" className="font-semibold text-white ml-1">
                <span className="absolute inset-0" aria-hidden="true" />
                Saiba mais <span aria-hidden="true">&rarr;</span>
              </a>
            </div>
          </div>
          <h1 className="mt-10 text-5xl font-bold tracking-tight text-white sm:text-7xl bg-clip-text text-transparent bg-gradient-to-b from-white to-white/50">
            Acelerando o Brasil com Dados em <span className="text-emerald-500">Tempo Real.</span>
          </h1>
          <p className="mt-6 text-lg leading-8 text-gray-400">
            O Gateway Nacional é a ponte ultra-rápida entre sua aplicação e as fontes de dados mais críticas do país. Performance extrema, latência mínima e disponibilidade absoluta.
          </p>
          <div className="mt-10 flex items-center gap-x-6">
            <a
              href="#"
              className="rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 transition-all active:scale-95"
            >
              Começar Agora
            </a>
            <a href="#" className="text-sm font-semibold leading-6 text-white hover:text-emerald-400 transition-colors">
              Ver Documentação <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
        
        {/* Visual Element Placeholder (Geometric Core) */}
        <div className="mt-16 sm:mt-24 lg:mt-0 lg:flex-shrink-0 lg:flex-grow">
          <div className="relative mx-auto w-[22.875rem] max-w-full sm:w-[35rem] lg:w-full">
             <div className="aspect-[1/1] rounded-2xl bg-white/5 p-8 ring-1 ring-white/10 backdrop-blur-3xl overflow-hidden flex items-center justify-center">
                <div className="relative w-full h-full animate-pulse-slow">
                   {/* This could be a complex SVG or a 3D Canvas element later */}
                   <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/20 to-blue-500/20 rounded-full blur-3xl" />
                   <div className="relative flex items-center justify-center h-full">
                      <div className="text-emerald-500 opacity-50 text-9xl font-black blur-[2px]">GN</div>
                      <div className="absolute text-white text-5xl font-bold tracking-widest">CORE</div>
                   </div>
                </div>
             </div>
          </div>
        </div>
      </section>

      {/* Feature Section Placeholder */}
      <section className="mx-auto max-w-7xl px-6 py-24 sm:py-32 lg:px-8 border-t border-white/5">
        <div className="mx-auto max-w-2xl lg:text-center">
          <h2 className="text-base font-semibold leading-7 text-emerald-500 uppercase tracking-widest">Eficiência Total</h2>
          <p className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Tudo o que você precisa para escalar.
          </p>
        </div>
        <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
          <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-16 lg:max-w-none lg:grid-cols-3">
            {[
              { name: 'Latência < 50ms', description: 'Nossa rede é otimizada para entregar dados em milissegundos, garantindo a melhor experiência para seus usuários.' },
              { name: 'SEO Nativo', description: 'Arquitetura construída com foco absoluto em ranqueamento e visibilidade nos motores de busca.' },
              { name: 'Segurança Bancária', description: 'Criptografia de ponta a ponta e conformidade total com LGPD para proteção máxima de dados.' },
            ].map((feature) => (
              <div key={feature.name} className="flex flex-col p-8 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-all group">
                <dt className="text-lg font-bold leading-7 text-white group-hover:text-emerald-500 transition-colors">
                  {feature.name}
                </dt>
                <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-gray-400">
                  <p className="flex-auto">{feature.description}</p>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </div>
  );
}
