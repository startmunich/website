import type { Metadata } from 'next';

import { OG_IMAGES } from '@/lib/metadata';

import MemberJourneyContent from './MemberJourneyContent';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Member Journey',
  description:
    'The START Munich member journey: how you grow from applicant to founder in two active semesters, from START Sprint to your department and the alumni network.',
  alternates: { canonical: 'https://www.startmunich.de/member-journey' },
  openGraph: {
    url: 'https://www.startmunich.de/member-journey',
    title: 'Member Journey | START Munich',
    description:
      'The START Munich member journey: how you grow from applicant to founder in two active semesters, from START Sprint to your department and the alumni network.',
    images: OG_IMAGES,
  },
};

export default function MemberJourneyPage() {
  return <MemberJourneyContent />;
}
