import type { Metadata } from 'next';

import { OG_IMAGES } from '@/lib/metadata';

import MemberNetworkContent from './MemberNetworkContent';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Member Network',
  description:
    'Where START Munich members and alumni work: the companies in our member network, grouped by sector.',
  alternates: { canonical: 'https://www.startmunich.de/member-network' },
  openGraph: {
    url: 'https://www.startmunich.de/member-network',
    title: 'Member Network | START Munich',
    description:
      'Where START Munich members and alumni work: the companies in our member network, grouped by sector.',
    images: OG_IMAGES,
  },
};

export default function MemberNetworkPage() {
  return <MemberNetworkContent />;
}
