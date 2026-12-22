// JsonLd.tsx — Schema.org Structured Data (JSON-LD) for Luvira.
// Global JsonLd outputs Organization + WebSite only (never hardcoded MOCK_PRODUCTS prices).
// ProductCatalogJsonLd outputs ItemList strictly from real server-loaded products.

import React from 'react';
import type { Product } from '@/types/product';

export const JsonLd: React.FC = () => {
  const globalSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': 'https://luvira.id/#organization',
        name: 'Luvira Official',
        url: 'https://luvira.id',
        logo: {
          '@type': 'ImageObject',
          url: 'https://luvira.id/logo-luvira.png',
          caption: 'Luvira Official Logo',
        },
        description:
          'Brand kaus kaki modest syar’i premium Indonesia dengan inovasi split-toe, anti-dirty black sole, dan anti-slip grip.',
        sameAs: [
          'https://www.instagram.com/luvira.official',
          'https://www.tiktok.com/@luvira.socks',
          'https://wa.me/6281386829952',
        ],
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: '+62-813-8682-9952',
          contactType: 'customer service',
          areaServed: 'ID',
          availableLanguage: ['Indonesian', 'English'],
        },
      },
      {
        '@type': 'WebSite',
        '@id': 'https://luvira.id/#website',
        url: 'https://luvira.id',
        name: 'Luvira Storefront',
        publisher: {
          '@id': 'https://luvira.id/#organization',
        },
        potentialAction: {
          '@type': 'SearchAction',
          target: 'https://luvira.id/?filter={search_term_string}',
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };

  return (
    <script
      id="luvira-jsonld"
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(globalSchema) }}
    />
  );
};

interface ProductCatalogJsonLdProps {
  products: Product[];
}

export const ProductCatalogJsonLd: React.FC<ProductCatalogJsonLdProps> = ({ products }) => {
  if (!products || products.length === 0) return null;

  const catalogSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    '@id': 'https://luvira.id/#itemlist',
    name: 'Koleksi Kaus Kaki Modest Syar’i Luvira',
    description: 'Daftar produk kaus kaki premium wudhu-friendly dan ergonomic split-toe Luvira.',
    numberOfItems: products.length,
    itemListElement: products.map((product, index) => {
      const imagePath = product.variants[0]?.image;
      const imageUrl =
        imagePath && imagePath.startsWith('http')
          ? imagePath
          : imagePath && imagePath.startsWith('/')
            ? `https://luvira.id${imagePath}`
            : undefined;

      const item: Record<string, unknown> = {
        '@type': 'Product',
        name: product.name,
        description: product.description,
        brand: {
          '@type': 'Brand',
          name: 'Luvira',
        },
        offers: {
          '@type': 'Offer',
          url: 'https://luvira.id/#catalog',
          priceCurrency: 'IDR',
          price: product.price,
          itemCondition: 'https://schema.org/NewCondition',
          seller: {
            '@id': 'https://luvira.id/#organization',
          },
        },
      };

      if (imageUrl) {
        item.image = imageUrl;
      }

      return {
        '@type': 'ListItem',
        position: index + 1,
        item,
      };
    }),
  };

  return (
    <script
      id="luvira-catalog-jsonld"
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(catalogSchema) }}
    />
  );
};
