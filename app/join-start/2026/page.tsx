import type { Metadata } from 'next';

import { APPLICATIONS_CLOSED_AT, APPLICATIONS_OPENED_AT } from '@/lib/applications';
import { OG_IMAGES } from '@/lib/metadata';

import JoinStartContent, { type ApplicationState } from './JoinStartContent';

const DESCRIPTION =
  "Apply to become a START Munich member: join Munich's student entrepreneurship community at TUM, LMU and HM.";

export const metadata: Metadata = {
  title: 'Join START Munich 2026',
  description: DESCRIPTION,
  alternates: { canonical: 'https://www.startmunich.de/join-start/2026' },
  robots: { index: false },
  openGraph: {
    url: 'https://www.startmunich.de/join-start/2026',
    title: 'Join START Munich 2026',
    description: DESCRIPTION,
    images: OG_IMAGES,
  },
};

interface JoinStart2026PageProps {
  searchParams?: Promise<{ beta?: string }>;
}

export default async function JoinStart2026Page({ searchParams }: JoinStart2026PageProps) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  // `?beta=true` previews the open state before launch (and after the close).
  const isBeta = resolvedSearchParams?.beta === 'true';
  const now = Date.now();
  const state: ApplicationState = isBeta
    ? 'live'
    : now >= APPLICATIONS_CLOSED_AT
      ? 'closed'
      : now >= APPLICATIONS_OPENED_AT
        ? 'live'
        : 'upcoming';

  return <JoinStartContent state={state} />;
}
