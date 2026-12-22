import type { Metadata } from 'next';

import { OG_IMAGES } from '@/lib/metadata';

import BayAreaContent from './BayAreaContent';

const description =
  "START Munich's Bay Area trip brings around 20 student entrepreneurs to San Francisco and Silicon Valley for company visits and conversations with founders, investors and researchers.";

export const metadata: Metadata = {
  title: 'Bay Area Trip',
  description,
  alternates: { canonical: 'https://www.startmunich.de/eventpage/bayarea' },
  openGraph: {
    url: 'https://www.startmunich.de/eventpage/bayarea',
    title: 'Bay Area Trip | START Munich',
    description,
    images: OG_IMAGES,
  },
};

export default function BayAreaPage() {
  return <BayAreaContent />;
}
