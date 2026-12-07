import { MetadataRoute } from 'next';

import { getPostSlugs } from '@/lib/posts';

const BASE = 'https://www.startmunich.de';

// Static last-modified date — update when content changes significantly
const LAST_MODIFIED = '2025-04-06';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPostSlugs();
  return [
    { url: `${BASE}/`, lastModified: LAST_MODIFIED, changeFrequency: 'weekly', priority: 1.0 },
    {
      url: `${BASE}/about-us`,
      lastModified: LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${BASE}/events`,
      lastModified: LAST_MODIFIED,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${BASE}/eventpage/bayarea`,
      lastModified: '2026-10-25',
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${BASE}/startups`,
      lastModified: LAST_MODIFIED,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${BASE}/partners`,
      lastModified: LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${BASE}/for-partners`,
      lastModified: LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${BASE}/members`,
      lastModified: LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${BASE}/member-journey`,
      lastModified: LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${BASE}/member-network`,
      lastModified: LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    { url: `${BASE}/apply`, lastModified: LAST_MODIFIED, changeFrequency: 'weekly', priority: 0.8 },
    ...posts.map(({ slug, updatedAt }) => ({
      url: `${BASE}/news/${slug}`,
      lastModified: updatedAt ?? LAST_MODIFIED,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ];
}
