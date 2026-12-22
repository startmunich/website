import { CtaBand } from '@/components/blocks/cta-band';
import { HeroSplit } from '@/components/blocks/hero-split';
import { PeopleGrid } from '@/components/blocks/people-grid';
import { StatsRow } from '@/components/blocks/stats-row';
import { LogoImage } from '@/components/site/logo-image';
import { Photo } from '@/components/site/photo';
import { Section, SectionHeader } from '@/components/ui/section';
import { getCurrentBoard } from '@/lib/members';
import type { BoardSeat } from '@/lib/memberTypes';
import { siteLinks } from '@/lib/site';
import { START_CHAPTER_COUNT } from '@/lib/startNetwork';

import { AdvisoryBoard } from './AdvisoryBoard';

const statements = [
  {
    label: 'Mission',
    title: 'Founders of tomorrow, made by doing.',
    body: 'A self-driven community where members learn by doing and get what they need to build things that matter.',
  },
  {
    label: 'Vision',
    title: 'The launchpad for ambitious students in Munich.',
    body: 'START Munich is the place where students in Munich turn ideas into real ventures.',
  },
];

const missionPartners = [
  {
    name: 'MTZ',
    // The old hotlinked mtz.de logo 404s; the name stands in until a file is vendored.
    logo: undefined,
    description:
      'The Münchner Technologiezentrum gives young tech companies office space, business coaching and a network near the Olympic Park, from first idea to market.',
  },
  {
    name: 'Munich Startup',
    logo: '/aboutUs/missionPartner/munich-startup-logo.png',
    description:
      "Munich's official startup portal connects founders with resources and investors, and maps the city's startup scene.",
  },
  {
    name: 'CDTM and Manage & More',
    logo: '/aboutUs/missionPartner/CDTM.png',
    description:
      'Both share our mission of supporting the next generation of Munich founders. They are educational programmes with a structured curriculum; we are a community that learns by doing. Some members join CDTM or Manage & More too, but doing both takes a lot of time.',
  },
];

const toPeople = (seats: BoardSeat[]) =>
  seats.map((seat) => ({
    name: seat.name,
    role: seat.role,
    image: seat.imageUrl,
    href: seat.linkedinUrl,
  }));

export default async function AboutUsContent() {
  // Portraits, names, roles and LinkedIn links come from the members platform, same as `/members`.
  // If it can't be reached the board section is left out rather than showing a stale list.
  const board = await getCurrentBoard();
  const executiveBoard = board?.executiveBoard ?? [];
  const departmentBoard = board?.departmentBoard ?? [];

  return (
    <>
      <HeroSplit
        title={
          <>
            Who we are.{' '}
            <span className="text-muted-foreground">
              Students building Munich&apos;s next companies since 2003.
            </span>
          </>
        }
        description="START Munich is a student-run community at the heart of Munich's startup scene. Members learn by doing: they start companies, run events and work with founders and investors."
        actions={[
          { label: 'Member journey', href: '/member-journey' },
          { label: 'Contact us', href: siteLinks.contact, external: true },
        ]}
      >
        <Photo
          src="/aboutUs/hero-opt.jpg"
          alt="START Munich members together at a community event"
          sizes="(max-width: 1440px) 100vw, 1400px"
          priority
          className="aspect-[4/3] md:aspect-[21/9]"
        />
      </HeroSplit>

      <Section divider>
        <div className="flex flex-col gap-12">
          <SectionHeader title="Why we exist" />
          <div className="grid-ruled grid-cols-1 md:grid-cols-2">
            {statements.map((statement) => (
              <div key={statement.label} className="flex flex-col gap-4 p-6 md:p-10">
                <p className="text-label-14 text-muted-foreground">{statement.label}</p>
                <h3 className="text-display-32 text-foreground">{statement.title}</h3>
                <p className="max-w-prose text-copy-16 text-muted-foreground">{statement.body}</p>
              </div>
            ))}
          </div>
          <StatsRow
            items={[
              { value: '2003', label: 'Founded', description: 'By students, in Munich.' },
              {
                value: '70+',
                label: 'Active members',
                description: 'From TUM, LMU, HM and other Munich universities.',
              },
              { value: '600+', label: 'Alumni', description: 'Founders, operators and investors.' },
              {
                value: String(START_CHAPTER_COUNT),
                label: 'START Network chapters',
                description: 'Munich is one of them.',
              },
            ]}
          />
        </div>
      </Section>

      {executiveBoard.length + departmentBoard.length > 0 && (
        <Section id="board" divider>
          <div className="flex flex-col gap-16">
            <SectionHeader
              label={board?.years}
              title="The board"
              description="The executive and department board who run START Munich this term."
              align="split"
            />
            {executiveBoard.length > 0 && (
              <div className="flex flex-col gap-8">
                <h3 className="text-heading-20 text-foreground">Executive board</h3>
                <PeopleGrid people={toPeople(executiveBoard)} />
              </div>
            )}
            {departmentBoard.length > 0 && (
              <div className="flex flex-col gap-8 border-t pt-16">
                <h3 className="text-heading-20 text-foreground">Department board</h3>
                <PeopleGrid people={toPeople(departmentBoard)} />
              </div>
            )}
          </div>
        </Section>
      )}

      <AdvisoryBoard />

      <Section id="mission-partners" divider>
        <div className="flex flex-col gap-12">
          <SectionHeader
            title="Mission partners"
            description="Organisations who share our mission and help us build Munich's next generation of founders."
            align="split"
          />
          <ul className="grid-ruled grid-cols-1 md:grid-cols-3">
            {missionPartners.map((partner) => (
              <li key={partner.name} className="flex flex-col gap-6 p-6 md:p-8">
                <div className="flex h-10 items-center">
                  {partner.logo ? (
                    <LogoImage
                      src={partner.logo}
                      name={partner.name}
                      alt=""
                      className="h-10 w-auto max-w-40"
                    />
                  ) : (
                    <h3 className="text-heading-24 text-foreground">{partner.name}</h3>
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  {partner.logo && (
                    <h3 className="text-label-16 font-medium text-foreground">{partner.name}</h3>
                  )}
                  <p className="text-copy-14 text-muted-foreground md:text-copy-16">
                    {partner.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <CtaBand
        className="border-t"
        title="Grow with START Munich"
        description="Shape your path as a member, or partner with Munich's most ambitious students."
        actions={[
          { label: 'Member journey', href: '/member-journey' },
          { label: 'Become a partner', href: siteLinks.deals, external: true },
        ]}
      />
    </>
  );
}
