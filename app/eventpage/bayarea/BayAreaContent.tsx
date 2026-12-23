import { CtaBand } from '@/components/blocks/cta-band';
import { HeroSplit } from '@/components/blocks/hero-split';
import { PeopleGrid } from '@/components/blocks/people-grid';
import { StatsRow } from '@/components/blocks/stats-row';
import { LogoImage } from '@/components/site/logo-image';
import { Photo } from '@/components/site/photo';
import { TextLink } from '@/components/site/text-link';
import { Section, SectionHeader } from '@/components/ui/section';

import {
  alumniStartups,
  type BayAreaPhoto,
  CONTACT,
  organisers,
  participantPhotos,
  programmePhotos,
  visits,
} from './data';
import { RouteLine } from './RouteLine';

function PhotoGrid({ photos }: { photos: BayAreaPhoto[] }) {
  return (
    <ul className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
      {photos.map((photo) => (
        <li key={photo.src}>
          <figure className="flex flex-col gap-3">
            <Photo
              src={photo.src}
              alt={photo.alt}
              sizes="(min-width: 1024px) 25vw, 50vw"
              className="aspect-[3/4]"
            />
            {photo.caption && (
              <figcaption className="text-label-13 text-muted-foreground">
                {photo.caption}
              </figcaption>
            )}
          </figure>
        </li>
      ))}
    </ul>
  );
}

export default function BayAreaContent() {
  return (
    <>
      <HeroSplit
        title="START Munich goes Bay Area."
        description="Student-led. Munich-built. Two weeks in San Francisco: around 20 student entrepreneurs visit startups, investors and research labs across the Bay Area and Silicon Valley."
        actions={[{ label: 'Partner with us', href: CONTACT }]}
      >
        <RouteLine />
      </HeroSplit>

      <Section id="start-munich" divider>
        <div className="flex flex-col gap-12 md:gap-16">
          <SectionHeader
            label="START Munich"
            title="Built by students. Built to go further."
            description={
              <>
                Germany&apos;s leading student entrepreneurship initiative, with 400+ members from
                TUM, LMU, HM and beyond. Entirely student-run and nonprofit, we connect ambitious
                builders across 15+ European chapters as part of START Global.
              </>
            }
            align="split"
          />
          <StatsRow
            items={[
              {
                value: '120+',
                label: 'Startups founded',
                description: 'Out of the START Munich community, from first ideas to companies.',
              },
              {
                value: '8',
                label: 'Y\u00a0Combinator startups',
                description: 'Founded by members and alumni.',
              },
              { value: '5', label: 'EWOR fellows', description: 'From our community.' },
              { value: '15+', label: 'European chapters', description: 'As part of START Global.' },
            ]}
          />
          <ul
            aria-label="Startups founded by the START Munich community"
            className="grid-ruled grid-cols-2 sm:grid-cols-3 lg:grid-cols-6"
          >
            {alumniStartups.map((startup) => (
              <li key={startup.name} className="min-w-0">
                <a
                  href={startup.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex h-36 flex-col items-center justify-center gap-3 rounded-md px-4 transition-colors hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  <LogoImage
                    src={startup.logo}
                    name={startup.name}
                    sizes="160px"
                    className="h-10 w-full max-w-36"
                  />
                  <span className="min-h-4 text-center text-label-12 text-muted-foreground">
                    {startup.affiliations.join(' · ')}
                    <span className="sr-only">
                      {startup.affiliations.length > 0 ? ', ' : ''}
                      {startup.name} (opens in a new tab)
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section id="programme" divider>
        <div className="flex flex-col gap-12 md:gap-16">
          <SectionHeader
            label="The programme"
            title="European talent. Bay Area innovation."
            description={
              <span className="flex flex-col gap-4">
                <span>
                  START goes Bay Area is a nonprofit international exchange programme organised by
                  START Munich. Each March, participants spend two weeks in San Francisco exploring
                  the Bay Area&apos;s technology and innovation ecosystem.
                </span>
                <span>
                  Visits to startups, venture capital firms, research institutions and innovation
                  hubs make room for candid conversations with the people behind them: to exchange
                  ideas, understand how companies are built and develop lasting connections.
                </span>
              </span>
            }
            align="split"
          />
          <PhotoGrid photos={programmePhotos} />
        </div>
      </Section>

      <Section id="participants" divider>
        <div className="flex flex-col gap-12 md:gap-16">
          <SectionHeader
            label="The participants"
            title="Twenty selected talents. Two weeks in the Bay Area."
            description={
              <span className="flex flex-col gap-4">
                <span>
                  Twenty students are selected from the START Network for their entrepreneurial
                  ambition and curiosity. They bring perspectives from business, engineering,
                  computer science and other disciplines, united by an interest in building
                  companies and solving meaningful problems.
                </span>
                <span>
                  Each participant has passed two competitive selections: first into the START
                  community, then into START goes Bay Area. They arrive ready to ask thoughtful
                  questions, contribute their own perspectives and learn from founders, researchers,
                  investors and one another.
                </span>
              </span>
            }
            align="split"
          />
          <PhotoGrid photos={participantPhotos} />
        </div>
      </Section>

      <Section id="connections" divider>
        <div className="flex flex-col gap-12 md:gap-16">
          <SectionHeader
            label="Connections"
            title="Last year's visits."
            description="Startups, labs, investors and universities that opened their doors to the group."
            align="split"
          />
          {/* Seven marks: four per row from md; on phones the last one spans the row. */}
          <ul className="grid-ruled grid-cols-2 max-md:last-row-span-2 md:grid-cols-4">
            {visits.map((visit) => (
              <li key={visit.logo} className="flex h-28 items-center justify-center px-6 md:h-32">
                <LogoImage
                  src={visit.logo}
                  name={visit.name}
                  sizes="160px"
                  className="h-12 w-full max-w-32"
                />
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section id="team" divider>
        <div className="flex flex-col gap-12 md:gap-16">
          <SectionHeader
            label="Meet the organisers"
            title="The team behind the programme."
            action={<TextLink href={CONTACT}>Write to the team at bayarea@startmunich.de</TextLink>}
          />
          {/* Five organisers: one row of five from tablets up, so nobody sits alone. */}
          <PeopleGrid
            columns={6}
            className="md:grid-cols-5"
            people={organisers.map((person) => ({
              name: person.name,
              role: 'LinkedIn',
              image: person.image,
              href: person.href,
            }))}
          />
        </div>
      </Section>

      <CtaBand
        title="Bring the trip to your company"
        description="Host a visit or support the programme: write to bayarea@startmunich.de."
        actions={[
          { label: 'Partner with us', href: CONTACT },
          {
            label: 'Follow START Munich',
            href: 'https://www.linkedin.com/company/startmunich/',
            external: true,
          },
        ]}
      />
    </>
  );
}
