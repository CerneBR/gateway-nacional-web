import React from 'react';

export default function StructuredData() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Gateway Nacional',
    description:
      'A plataforma definitiva para integração de APIs e dados governamentais no Brasil com performance extrema.',
    applicationCategory: 'UtilityApplication',
    operatingSystem: 'Web',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'BRL',
    },
    publisher: {
      '@type': 'Organization',
      name: 'CerneBR',
      url: 'https://cernebr.dev.br/',
      logo: {
        '@type': 'ImageObject',
        url: 'https://cernebr.dev.br/icon.png',
      },
    },
    url: 'https://cernebr.dev.br/',
    image: 'https://cernebr.dev.br/og-image.png',
  };

  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Gateway Nacional',
    url: 'https://cernebr.dev.br/',
    potentialAction: {
      '@type': 'SearchAction',
      target: 'https://cernebr.dev.br/search?q={search_term_string}',
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
    </>
  );
}
