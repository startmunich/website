import type { Metadata } from 'next';

import { OG_IMAGES } from '@/lib/metadata';
import { getAllPartners, getFeaturedPartners } from '@/lib/sanityContent';

import PartnersContent from './PartnersContent';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Partners',
  description:
    "START Munich's partners: technology companies, investors, research institutions and initiatives that work with Munich's student founders.",
  alternates: { canonical: 'https://www.startmunich.de/partners' },
  openGraph: {
    url: 'https://www.startmunich.de/partners',
    title: 'Partners | START Munich',
    description:
      "START Munich's partners: technology companies, investors, research institutions and initiatives that work with Munich's student founders.",
    images: OG_IMAGES,
  },
};

export default async function PartnersPage() {
  // Same Sanity source as /api/partners; degrades to an empty list rather than throwing.
  const [partners, featured] = await Promise.all([getAllPartners(), getFeaturedPartners()]);
  return <PartnersContent partners={partners} featured={featured} />;
}
