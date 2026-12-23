/**
 * News index — Server Component
 *
 * Every visible Sanity `newsItem` (the same feed as the home page's "Latest at
 * START"), newest first as ordered in the CMS. Items link to a post on this
 * site (`/news/<slug>`) or out to LinkedIn and Instagram. ISR: one hour.
 */
import type { Metadata } from 'next';

import { Bento } from '@/components/blocks/bento';
import { CtaBand } from '@/components/blocks/cta-band';
import { newsBentoItems } from '@/components/site/news-items';
import { SocialLinks } from '@/components/site/social-links';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import { Section, SectionHeader } from '@/components/ui/section';
import { OG_IMAGES } from '@/lib/metadata';
import { getNewsItems } from '@/lib/sanityContent';

const DESCRIPTION =
  'Recaps, wins and announcements from START Munich, the student entrepreneurship community in Munich.';

export const metadata: Metadata = {
  title: 'News',
  description: DESCRIPTION,
  alternates: { canonical: 'https://www.startmunich.de/news' },
  openGraph: {
    url: 'https://www.startmunich.de/news',
    title: 'News | START Munich',
    description: DESCRIPTION,
    images: OG_IMAGES,
  },
};

export const revalidate = 3600;

export default async function NewsPage() {
  const news = await getNewsItems();

  return (
    <>
      <Section>
        <div className="flex flex-col gap-12">
          <SectionHeader
            as="h1"
            title={
              <>
                News <span className="text-muted-foreground">from the community</span>
              </>
            }
            description="Event recaps, startup wins and announcements. Follow us for everything in between."
            action={<SocialLinks />}
            align="split"
          />
          {news.length > 0 ? (
            <Bento
              columns={3}
              className="md:max-lg:last-row-span-2 lg:last-row-span-3"
              items={newsBentoItems(news)}
            />
          ) : (
            <Empty className="border">
              <EmptyHeader>
                <EmptyTitle>No news yet</EmptyTitle>
                <EmptyDescription>
                  Follow START Munich on LinkedIn and Instagram for the latest updates.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}
        </div>
      </Section>
      <CtaBand
        title="Be part of the next story"
        description="Meet the community at an event, or join START Munich."
        actions={[
          { label: 'Join START Munich', href: '/apply' },
          { label: 'Upcoming events', href: '/events' },
        ]}
      />
    </>
  );
}
