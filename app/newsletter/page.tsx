import type { Metadata } from 'next';

import { OG_IMAGES } from '@/lib/metadata';
import { emailFromSignupParam, NEWSLETTER_NAME, NEWSLETTER_URL } from '@/lib/newsletter';

import NewsletterContent from './NewsletterContent';

const DESCRIPTION =
  "A short monthly email from Munich's student startup community: events to join, founder stories and opportunities.";

export const metadata: Metadata = {
  title: 'Newsletter',
  description: DESCRIPTION,
  alternates: { canonical: NEWSLETTER_URL },
  robots: { index: false },
  openGraph: {
    url: NEWSLETTER_URL,
    title: NEWSLETTER_NAME,
    description: DESCRIPTION,
    images: OG_IMAGES,
  },
};

interface NewsletterPageProps {
  searchParams: Promise<{ signup?: string | string[]; confirmed?: string | string[] }>;
}

export default async function NewsletterPage({ searchParams }: NewsletterPageProps) {
  const { signup, confirmed } = await searchParams;
  return (
    <NewsletterContent
      invitedEmail={emailFromSignupParam(signup)}
      isConfirmed={confirmed === '1'}
    />
  );
}
