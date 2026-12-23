import { MapPinIcon } from 'lucide-react';

import { CtaBand } from '@/components/blocks/cta-band';
import { HeroSplit } from '@/components/blocks/hero-split';
import { EmbedHeightReporter } from '@/components/site/embed-height-reporter';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import { Section, SectionHeader } from '@/components/ui/section';
import { Stat, StatGroup } from '@/components/ui/stat';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { applicationsOpen } from '@/lib/applications';
import { siteLinks } from '@/lib/site';
import type { Company } from '@/lib/types';

import StartupCard from './StartupCard';
import { StartupDirectory } from './StartupDirectory';

/** Startups that predate the CMS and are not listed one by one, added to every headline count. */
const UNLISTED_STARTUPS = 30;

const MTZ_MAP =
  'https://www.openstreetmap.org/export/embed.html?bbox=11.530690491199495%2C48.17274171704395%2C11.53356581926346%2C48.17436585858368&layer=mapnik&marker=48.173553794244306%2C11.532128155231476';

/**
 * `/startups`: hero-split with the portfolio's numbers, the spotlight programmes as tabs, the
 * searchable directory, the MTZ note and a closing CTA. A Server Component: every logo and name is
 * in the initial HTML; filtering and tabs are small client islands.
 */
export default function StartupsContent({ companies }: { companies: Company[] }) {
  const featured = companies.filter((company) => company.isSpotlight);
  const yc = companies.filter((company) => company.isYCombinator);
  const ewor = companies.filter((company) => company.isEWOR);
  const open = applicationsOpen();

  const programmes = [
    {
      value: 'featured',
      label: 'Featured',
      badge: 'Featured',
      description: 'Startups that have reached a valuation of more than €10 million.',
      companies: featured,
    },
    {
      value: 'yc',
      label: 'Y Combinator',
      badge: 'YC',
      description:
        "Alumni of Y Combinator's three-month programme. YC has funded 4,000+ companies, including Airbnb, Dropbox, Stripe and Reddit.",
      companies: yc,
    },
    {
      value: 'ewor',
      label: 'EWOR',
      badge: 'EWOR',
      description:
        'Alumni of EWOR, a global fellowship that backs founders with funding, mentorship and a community of entrepreneurs.',
      companies: ewor,
    },
  ].filter((programme) => programme.companies.length > 0);

  return (
    <>
      <EmbedHeightReporter />

      <HeroSplit
        title={
          <>
            Startups <span className="text-muted-foreground">built by our members and alumni.</span>
          </>
        }
        description={
          'From Y\u00a0Combinator companies to deep tech: the companies START Munich founders have started, and the teams that are hiring.'
        }
        actions={[
          { label: 'Explore open jobs', href: siteLinks.jobs, external: true },
          { label: 'Member journey', href: '/member-journey' },
        ]}
      >
        <StatGroup className="grid-cols-2">
          <Stat size="lg" label="Startups" value={`${companies.length + UNLISTED_STARTUPS}+`} />
          <Stat size="lg" label="Capital raised" value="€3B+" />
          <Stat size="lg" label={'Y\u00a0Combinator alumni'} value={yc.length} />
          <Stat size="lg" label="EWOR alumni" value={ewor.length} />
        </StatGroup>
      </HeroSplit>

      {programmes.length > 0 && (
        <Section id="spotlight" divider>
          <div className="flex flex-col gap-12">
            <SectionHeader
              title="In the spotlight"
              description={'Featured companies, and the alumni of Y\u00a0Combinator and EWOR.'}
              align="split"
            />
            <Tabs defaultValue={programmes[0].value} className="gap-8">
              <TabsList variant="line" className="w-full justify-start overflow-x-auto border-b">
                {programmes.map((programme) => (
                  <TabsTrigger
                    key={programme.value}
                    value={programme.value}
                    className="flex-none px-3"
                  >
                    {programme.label}
                    <span className="text-muted-foreground tabular-nums">
                      {programme.companies.length}
                    </span>
                  </TabsTrigger>
                ))}
              </TabsList>
              {programmes.map((programme, tabIndex) => (
                <TabsContent
                  key={programme.value}
                  value={programme.value}
                  className="flex flex-col gap-6"
                >
                  <p className="max-w-[60ch] text-copy-16 text-muted-foreground">
                    {programme.description}
                  </p>
                  <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {programme.companies.map((company, index) => (
                      <li key={company.id}>
                        <StartupCard
                          company={company}
                          badge={programme.badge}
                          priority={tabIndex === 0 && index < 6}
                        />
                      </li>
                    ))}
                  </ul>
                </TabsContent>
              ))}
            </Tabs>
          </div>
        </Section>
      )}

      <Section id="directory" divider>
        <div className="flex flex-col gap-12">
          <SectionHeader
            title="All startups"
            description="Search by name or founder, or filter by category and founding year."
            align="split"
          />
          {companies.length > 0 ? (
            <StartupDirectory companies={companies} />
          ) : (
            <Empty className="border py-16">
              <EmptyHeader>
                <EmptyTitle>The directory is being updated</EmptyTitle>
                <EmptyDescription>Our startups will be listed here again shortly.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}
        </div>
      </Section>

      <Section id="mtz" divider>
        <div className="grid-page items-center gap-y-10">
          <div className="col-span-full flex flex-col gap-6 lg:col-span-5">
            <SectionHeader
              label={
                <>
                  <MapPinIcon aria-hidden="true" />
                  Location partner
                </>
              }
              title="At home in the MTZ"
              description="START Munich and the startups marked MTZ are based at the Münchner Technologiezentrum, one of Munich's leading innovation hubs."
            />
            <address className="text-copy-14 text-muted-foreground not-italic">
              Agnes-Pockels-Bogen 1, 80992 München
            </address>
          </div>
          <div className="col-span-full aspect-16/10 overflow-hidden rounded-lg shadow-border lg:col-span-6 lg:col-start-7">
            <iframe
              title="The MTZ on OpenStreetMap"
              src={MTZ_MAP}
              loading="lazy"
              className="size-full"
            />
          </div>
        </div>
      </Section>

      <CtaBand
        title="Start your company with us"
        description="Join START Munich for the support, network and resources to turn an idea into a company."
        actions={[
          open
            ? { label: 'Apply now', href: '/join-start/2026' }
            : { label: 'Join the waitlist', href: '/apply' },
          { label: 'Member journey', href: '/member-journey' },
        ]}
      />
    </>
  );
}
