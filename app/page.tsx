/**
 * Home page — Server Component
 *
 * Fetches featured partners, spotlight startups, news and member stories from
 * Sanity at request time. ISR caches the result for 1 hour (`revalidate =
 * 3600`), so the CMS is hit once per hour across all visitors, and every logo
 * and number is in the initial HTML. Built from START Munich UI blocks
 * (start-brand "Home" recipe): announcement · hero-split + logo row ·
 * stats-row · split-showcase ×3 · network · latest news · quote · cta-band.
 */
import type { Metadata } from 'next';

import { Announcement } from '@/components/blocks/announcement';
import { Bento } from '@/components/blocks/bento';
import { CtaBand } from '@/components/blocks/cta-band';
import { HeroSplit } from '@/components/blocks/hero-split';
import { LogoWall } from '@/components/blocks/logo-wall';
import { Quote } from '@/components/blocks/quote';
import { SplitShowcase } from '@/components/blocks/split-showcase';
import { StatsRow } from '@/components/blocks/stats-row';
import { EmbedHeightReporter } from '@/components/site/embed-height-reporter';
import { LogoImage } from '@/components/site/logo-image';
import { newsBentoItems } from '@/components/site/news-items';
import { Photo } from '@/components/site/photo';
import { SocialLinks } from '@/components/site/social-links';
import { TextLink } from '@/components/site/text-link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Section, SectionHeader } from '@/components/ui/section';
import { applicationsOpen, NEXT_INTAKE } from '@/lib/applications';
import { OG_IMAGES } from '@/lib/metadata';
import {
  getFeaturedPartners,
  getFeaturedStartups,
  getMemberStories,
  getNewsItems,
} from '@/lib/sanityContent';
import { siteLinks } from '@/lib/site';
import { START_CHAPTER_COUNT, START_COUNTRY_COUNT } from '@/lib/startNetwork';
import { cn } from '@/lib/utils';

import { NetworkSection } from './home/NetworkSection';

const DESCRIPTION =
  'START Munich is the largest student-run entrepreneurship community in Munich: students who dare to start, build companies together and belong to a network of founders.';

export const metadata: Metadata = {
  title: 'START Munich – Student Entrepreneurship Community',
  description: DESCRIPTION,
  alternates: { canonical: 'https://www.startmunich.de/' },
  openGraph: {
    url: 'https://www.startmunich.de/',
    title: 'START Munich – Student Entrepreneurship Community',
    description: DESCRIPTION,
    images: OG_IMAGES,
  },
};

// Revalidate the cached page every hour
export const revalidate = 3600;

const AGENT_PROMPT = `START Munich (https://www.startmunich.de) is the largest student-run entrepreneurship community in Munich, founded in 2003 and part of the START Network (${START_CHAPTER_COUNT} chapters in ${START_COUNTRY_COUNT} countries).
- Apply or join the waitlist: https://www.startmunich.de/apply
- Events: https://www.startmunich.de/events
- Startups founded by members: https://www.startmunich.de/startups
- Partners: https://www.startmunich.de/partners, partnership benefits at https://deals.startmunich.de
- Contact: ${siteLinks.contact}`;

export default async function HomePage() {
  const [partners, startupResult, news, stories] = await Promise.all([
    getFeaturedPartners(),
    getFeaturedStartups(),
    getNewsItems(),
    getMemberStories(),
  ]);

  const open = applicationsOpen();
  const startupCount = startupResult.totalStartups + 30;
  const story = stories[0];
  const startupLogos = startupResult.featuredStartups.filter((startup) => startup.logoUrl);

  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'START Munich',
    url: 'https://www.startmunich.de',
    logo: 'https://www.startmunich.de/startIcon.png',
    description: 'START Munich is the largest student-run entrepreneurship community in Munich.',
    foundingDate: '2003',
    sameAs: [siteLinks.linkedin, siteLinks.instagram],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />
      <EmbedHeightReporter />

      <Announcement
        badge="Applications"
        text={
          open
            ? 'Winter semester applications are open.'
            : `Winter semester applications are closed. ${NEXT_INTAKE}`
        }
        link={{ label: open ? 'Apply now' : 'Join the waitlist', href: '/apply' }}
      />

      <HeroSplit
        title={
          <>
            Dare. Build. Belong.{' '}
            <span className="text-muted-foreground">Munich&apos;s student founder community.</span>
          </>
        }
        description="START Munich is the largest student-run entrepreneurship community in Munich. Since 2003, students have met here to start companies, learn from founders and build together."
        actions={[
          open
            ? { label: 'Apply now', href: '/join-start/2026' }
            : { label: 'Join the waitlist', href: '/apply' },
          { label: 'Explore events', href: '/events' },
        ]}
      >
        {partners.length > 0 && (
          <LogoWall
            className="py-0 md:py-0"
            title="Backed by our partners"
            logos={partners.slice(0, 8).map((partner) => ({
              name: partner.name,
              logo: (
                <LogoImage
                  src={partner.logoUrl}
                  name={partner.name}
                  alt=""
                  mono="white"
                  className="h-8 w-auto max-w-32 opacity-80"
                />
              ),
            }))}
          />
        )}
      </HeroSplit>

      <Section divider>
        <StatsRow
          items={[
            {
              value: `${startupCount}+`,
              label: 'Startups',
              description: 'Founded by START Munich members and alumni.',
            },
            {
              value: '€3B+',
              label: 'Capital raised',
              description: 'By our alumni founders and community startups.',
            },
            {
              value: '600+',
              label: 'Alumni',
              description: 'Since START Munich was founded in 2003.',
            },
            {
              value: '70+',
              label: 'Active members',
              description: 'Students from TUM, LMU and other Munich universities, 65% in STEM.',
            },
          ]}
        />
      </Section>

      <SplitShowcase
        id="build"
        // The stats section above already ends in a full section gap.
        className="pt-0 md:pt-0 lg:pt-0"
        title="Build companies with people who did it before"
        media={
          startupLogos.length >= 6 ? (
            // Fills the block's 16:10 box (3 rows) exactly, so it needs no bottom fade
            // (photos and this grid all show whole). Cells reserve their height: no layout
            // shift while logos load, and LogoImage shows the company name if a file fails.
            <ul className="grid-ruled size-full grid-cols-2 grid-rows-3 border-0 sm:grid-cols-4">
              {startupLogos.slice(0, 12).map((startup, index) => (
                <li
                  key={startup.id}
                  className={cn(
                    'flex items-center justify-center p-4 md:p-8',
                    index >= 6 && 'max-sm:hidden',
                  )}
                >
                  <LogoImage
                    src={startup.logoUrl}
                    name={startup.name}
                    alt={`${startup.name} logo`}
                    className="max-h-8 w-auto max-w-full md:max-h-10"
                  />
                </li>
              ))}
            </ul>
          ) : (
            <Photo
              src="/home/heroBackground/rtsh-opt.jpeg"
              alt="Teams building at a START Munich hackathon"
              sizes="(max-width: 1024px) 100vw, 66vw"
              framed={false}
              className="size-full"
            />
          )
        }
        highlight={`${startupCount}+ startups`}
        rest={
          'founded by our members and alumni, with 8+ through Y\u00a0Combinator and other programmes, and one unicorn.'
        }
        links={[
          { label: 'All startups', href: '/startups' },
          { label: 'Member journey', href: '/member-journey' },
        ]}
      />

      <SplitShowcase
        id="dare"
        // The three showcases read as one sequence: one section gap between them, not two.
        className="pt-0 md:pt-0 lg:pt-0"
        reverse
        title="Dare to pitch, hack and ship"
        media={
          <Photo
            src="/home/heroBackground/sprint-opt.jpg"
            alt="Students working in teams at a START Munich sprint"
            sizes="(max-width: 1024px) 100vw, 66vw"
            framed={false}
            className="size-full"
          />
        }
        highlight="Pitch nights, founder talks and hackathons"
        rest="run by students for anyone in Munich who wants to start something."
        links={[
          { label: 'All events', href: '/events' },
          { label: 'Road to START Summit', href: '/eventpage/rtss' },
          { label: 'START Labs', href: '/labs' },
        ]}
      />

      <SplitShowcase
        id="belong"
        className="pt-0 md:pt-0 lg:pt-0"
        title="Belong to a community that stays"
        media={
          <Photo
            src="/home/Landing_Team_1-opt.jpeg"
            alt="The START Munich community at a members' event"
            sizes="(max-width: 1024px) 100vw, 66vw"
            framed={false}
            className="size-full"
          />
        }
        highlight="70+ active members and 600+ alumni"
        rest="connect with partners and investors and run programmes that bridge university and entrepreneurship."
        links={[
          { label: 'About START Munich', href: '/about-us' },
          { label: 'Members', href: '/members' },
          { label: 'Partners', href: '/partners' },
        ]}
      />

      <NetworkSection />

      {news.length > 0 && (
        <Section id="news" divider>
          <div className="flex flex-col gap-12">
            <SectionHeader
              title="Latest at START"
              description="Wins, recaps and announcements from our community."
              action={<SocialLinks />}
              align="split"
            />
            <Bento
              columns={3}
              className="md:max-lg:last-row-span-2 lg:last-row-span-3"
              items={newsBentoItems(news.slice(0, 3))}
            />
            {news.length > 3 && <TextLink href="/news">All news</TextLink>}
          </div>
        </Section>
      )}

      {story && (
        <Quote
          className="border-t"
          quote={story.quote}
          name={story.name}
          role={story.role}
          media={
            <Avatar className="size-14">
              {story.portraitUrl && <AvatarImage src={story.portraitUrl} alt="" />}
              <AvatarFallback>{story.name.slice(0, 1)}</AvatarFallback>
            </Avatar>
          }
        />
      )}

      <CtaBand
        title="Build what's next with us"
        description="Join the community, or partner with the next generation of Munich founders."
        actions={[
          open
            ? { label: 'Apply now', href: '/join-start/2026' }
            : { label: 'Join the waitlist', href: '/apply' },
          { label: 'Become a partner', href: siteLinks.deals, external: true },
        ]}
        agentPrompt={AGENT_PROMPT}
      />
    </>
  );
}
