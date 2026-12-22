import type { Metadata } from 'next';

import { OG_IMAGES } from '@/lib/metadata';
import { getAllStartups } from '@/lib/sanityContent';

import StartupsContent from './StartupsContent';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Startups',
  description:
    'Startups founded by START Munich members and alumni, from Y Combinator companies to deep tech. Search the directory and find teams that are hiring.',
  alternates: { canonical: 'https://www.startmunich.de/startups' },
  openGraph: {
    url: 'https://www.startmunich.de/startups',
    title: 'Startups | START Munich',
    description:
      'Startups founded by START Munich members and alumni, from Y Combinator companies to deep tech. Search the directory and find teams that are hiring.',
    images: OG_IMAGES,
  },
};

export default async function StartupsPage() {
  // Same Sanity source as /api/startups, read on the server so every logo is in the first HTML.
  // Degrades to an empty list rather than throwing.
  const companies = await getAllStartups();
  return <StartupsContent companies={companies} />;
}
