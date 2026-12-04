// app/sitemap.ts — Dynamic XML Sitemap Generator for Next.js App Router.
// Provides search engines with indexed routes and priority levels.

import { MetadataRoute } from 'next';
import { getAllNasihat } from '@/data/nasihat';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://luvira.id';
  const currentDate = new Date();

  const nasihatRoutes: MetadataRoute.Sitemap = getAllNasihat().map((article) => ({
    url: `${baseUrl}/nasihat/${article.slug}`,
    lastModified: new Date(article.publishedAt),
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  return [
    {
      url: `${baseUrl}`,
      lastModified: currentDate,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/nasihat`,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    ...nasihatRoutes,
    {
      url: `${baseUrl}/checkout`,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/admin`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.1,
    },
  ];
}
