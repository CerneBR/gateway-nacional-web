import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'http://cernebr.dev.br';
  
  // In a real app, you might fetch dynamic routes here
  const routes = [
    '',
    '/docs',
    '/api',
    '/sobre',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: route === '' ? 1 : 0.8,
  }));

  return routes;
}
