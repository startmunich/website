import { CtaBand } from '@/components/blocks/cta-band';
import { HeroSplit } from '@/components/blocks/hero-split';
import { LogoWall } from '@/components/blocks/logo-wall';
import { EmbedHeightReporter } from '@/components/site/embed-height-reporter';
import { LogoImage } from '@/components/site/logo-image';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import { Section, SectionHeader } from '@/components/ui/section';
import { siteLinks } from '@/lib/site';
import type { Partner } from '@/lib/types';

import { type PartnerCategory, PartnerDirectory } from './PartnerDirectory';

const CONTACT_URL = 'https://tally.so/r/3xpGQG';

const CATEGORY_ORDER = [
  'TECHNOLOGY',
  'RESEARCH',
  'VENTURE CAPITAL',
  'ECOSYSTEM',
  'INITIATIVES',
  'STARTUP',
  'INDUSTRY',
  'OTHER',
];

const sentenceCase = (value: string) => value.charAt(0) + value.slice(1).toLowerCase();

/** Partners grouped by their CMS category, in the fixed order above, unknown ones last. */
function groupPartners(partners: Partner[]): PartnerCategory[] {
  const groups = new Map<string, Partner[]>();
  for (const partner of partners) {
    const key = (partner.category || 'Other').toUpperCase();
    groups.set(key, [...(groups.get(key) ?? []), partner]);
  }
  const rank = (key: string) => {
    const index = CATEGORY_ORDER.indexOf(key);
    return index === -1 ? CATEGORY_ORDER.length : index;
  };
  return [...groups.entries()]
    .sort(([a], [b]) => rank(a) - rank(b) || a.localeCompare(b))
    .map(([key, items]) => ({ key, label: sentenceCase(key), partners: items }));
}

/**
 * `/partners` (start-brand partners recipe): hero-split with the counts, the partners grouped by
 * category in ruled logo grids, and a CTA band. Server-rendered from Sanity, the same source as
 * /api/partners; only the category filter and search run in the browser.
 */
export default function PartnersContent({
  partners,
  featured,
}: {
  partners: Partner[];
  /** Featured partners with their transparent logo, for the hero's logo row. */
  featured: Partner[];
}) {
  const categories = groupPartners(partners);

  return (
    <>
      <EmbedHeightReporter />

      <HeroSplit
        title={
          <>
            Partners{' '}
            <span className="text-muted-foreground">
              who build with Munich&apos;s student founders.
            </span>
          </>
        }
        description="Technology companies, investors, research institutions and initiatives that sponsor events, host workshops and meet the next generation of founders with us."
        actions={[
          { label: 'Become a partner', href: siteLinks.deals, external: true },
          { label: 'Contact us', href: CONTACT_URL, external: true },
        ]}
      >
        {featured.length > 0 && (
          <LogoWall
            className="py-0 md:py-0"
            title="Featured partners"
            logos={featured.slice(0, 8).map((partner) => ({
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

      <Section id="partners" divider>
        <div className="flex flex-col gap-12">
          <SectionHeader
            title="Our partners"
            description={`${partners.length} partners, grouped by what they do. Filter by category or search by name.`}
            align="split"
          />
          {categories.length > 0 ? (
            <PartnerDirectory categories={categories} />
          ) : (
            <Empty className="border py-16">
              <EmptyHeader>
                <EmptyTitle>Our partner list is being updated</EmptyTitle>
                <EmptyDescription>Check back soon.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}
        </div>
      </Section>

      <CtaBand
        title="Partner with START Munich"
        description="Meet ambitious students from Munich's universities: sponsor events, host workshops and work with the next generation of founders."
        actions={[
          { label: 'Partnership benefits', href: siteLinks.deals, external: true },
          { label: 'Contact us', href: CONTACT_URL, external: true },
        ]}
      />
    </>
  );
}
