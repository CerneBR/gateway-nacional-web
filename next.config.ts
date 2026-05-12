import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Version Skew Protection: Garante que os clientes sempre consumam 
  // os assets e Serverless Functions da versão correta do deploy.
  deploymentId: process.env.VERCEL_DEPLOYMENT_ID || Date.now().toString(),
  
  // Otimizações de rede e segurança
  poweredByHeader: false,
  compress: true,
  
  // Configurações experimentais para performance de build (se suportado)
  experimental: {
    // Se o projeto crescer, Turbopack ajudará no desenvolvimento
    // turbo: {
    //   rules: {
    //     '*.svg': ['@svgr/webpack'],
    //   },
    // },
  },
  
  // Otimização de imagens para Edge Caching
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [], // Adicione padrões se usar imagens externas
  },
  
  // Otimizações de compilação
  typescript: {
    // Otimiza o build pulando a checagem se você tiver um step de lint separado
    ignoreBuildErrors: false, 
  },
};

export default nextConfig;
