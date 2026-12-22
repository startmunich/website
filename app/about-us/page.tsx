import type { Metadata } from 'next';

import { OG_IMAGES } from '@/lib/metadata';

import AboutUsContent from './AboutUsContent';

// The board is read from the members platform at request time (see `lib/members.ts`).
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'About Us',
  description:
    "Meet the team behind START Munich: our mission, our board and advisors, and the students who have run Munich's student entrepreneurship community since 2003.",
  alternates: { canonical: 'https://www.startmunich.de/about-us' },
  openGraph: {
    url: 'https://www.startmunich.de/about-us',
    title: 'About Us | START Munich',
    description:
      "Meet the team behind START Munich: our mission, our board and advisors, and the students who have run Munich's student entrepreneurship community since 2003.",
    images: OG_IMAGES,
  },
};

export default function AboutUsPage() {
  return <AboutUsContent />;
}
