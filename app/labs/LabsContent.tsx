import { CheckIcon, XIcon } from 'lucide-react';

import { Faq } from '@/components/blocks/faq';
import { FramedVideo } from '@/components/blocks/framed-video';
import { MicrositeFooter } from '@/components/blocks/microsite-footer';
import { MicrositeHeader } from '@/components/blocks/microsite-header';
import { EmbedHeightReporter } from '@/components/site/embed-height-reporter';
import {
  micrositeFooterColumns,
  MicrositeFooterLogo,
  MicrositeHomeLogo,
  MicrositeLegal,
  micrositeSections,
} from '@/components/site/microsite';
import { buttonVariants } from '@/components/ui/button';
import { Container, Section, SectionHeader } from '@/components/ui/section';
import { cn } from '@/lib/utils';

import { ApplyLink, LabsLabel } from './components';
import { criteria, formatSpecs, labsFaqs } from './data';
import { JourneyTimeline } from './JourneyTimeline';

const navLinks = [
  { label: 'About', href: '#about' },
  { label: 'How it works', href: '#program' },
  { label: 'Roadmap', href: '#manifesto' },
  { label: 'FAQ', href: '#faq' },
];

const organisers = [
  { href: 'https://www.startmunich.de/', alt: 'START Munich', src: 'startmunich.png', h: 'h-9' },
  { href: 'https://www.one-aim.org/', alt: 'OneAIM', src: 'oneaim.png', h: 'h-8' },
];

function Hero() {
  return (
    <section aria-labelledby="labs-title">
      <Container>
        <div className="grid-page gap-y-8 pt-16 pb-12 md:pt-24 lg:pt-32 lg:pb-16">
          <div className="col-span-full flex flex-col gap-6 lg:col-span-7">
            <p className="text-label-14 font-medium text-muted-foreground">
              START Labs · MedTech edition
            </p>
            <h1
              id="labs-title"
              className="text-display-40 text-foreground md:text-display-56 lg:text-display-64"
            >
              You&rsquo;re not a student.{' '}
              <span className="text-muted-foreground">You&rsquo;re a founder.</span>
            </h1>
          </div>
          <div className="col-span-full flex flex-col gap-8 lg:col-span-4 lg:col-start-9 lg:self-end">
            <p className="text-copy-18 text-muted-foreground">
              Most programs teach entrepreneurship. We make you build a company, in eight weeks, on
              real clinical challenges from hospitals and health-tech partners.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <ApplyLink location="hero" />
              <a
                href="#program"
                className={cn(buttonVariants({ variant: 'outline', size: 'xl' }), 'rounded-full')}
              >
                How it works
              </a>
            </div>
            <p className="text-label-13 text-muted-foreground">
              Deadline 30 April 2026 · Limited spots · Munich, in person
            </p>
          </div>
        </div>
        <FramedVideo
          src="/labs/videos/START_LABS_trimmed_video.mp4"
          poster="/labs/videos/START_LABS_poster.jpg"
          label="START Labs participants pitching and meeting at an event"
        />
        <div className="flex flex-col items-center gap-4 py-12 sm:flex-row sm:justify-center sm:gap-8">
          <p className="text-label-13 text-muted-foreground">This edition is organised by</p>
          <div className="flex items-center gap-6">
            {organisers.map((org, index) => (
              <div key={org.alt} className="flex items-center gap-6">
                {index > 0 && (
                  <span aria-hidden="true" className="text-label-14 text-muted-foreground">
                    ×
                  </span>
                )}
                <a
                  href={org.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-sm opacity-70 transition-opacity hover:opacity-100 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  {/* Variable-aspect partner logo from an external host (not in remotePatterns). */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    alt={org.alt}
                    src={`https://raw.githubusercontent.com/genepearl/start-labs-2026/main/images/${org.src}`}
                    className={cn(org.h, 'w-auto mix-blend-screen')}
                  />
                </a>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

function Problem() {
  const sides = [
    {
      label: 'On one side',
      title: 'Healthcare organizations',
      text: 'Real problems. No bandwidth, no time, no angle to solve them.',
    },
    {
      label: 'On the other',
      title: 'Ambitious builders',
      text: 'Real skills. No problem worth their time.',
    },
  ];
  return (
    <Section id="about" divider className="scroll-mt-16">
      <SectionHeader
        align="split"
        label={<LabsLabel>The problem</LabsLabel>}
        title={
          <>
            The world isn&rsquo;t broken.{' '}
            <span className="text-muted-foreground">It&rsquo;s disconnected.</span>
          </>
        }
        description="Ambitious builders are launching their fifth AI notetaker. Organizations with real problems are stuck fighting fires. They never meet."
      />
      <div className="mt-12 grid border-t border-l md:mt-16 md:grid-cols-2">
        {sides.map((side) => (
          <div key={side.title} className="flex flex-col gap-2 border-r border-b p-6 md:p-8">
            <p className="text-label-13 text-muted-foreground">{side.label}</p>
            <h3 className="text-display-24 text-foreground">{side.title}</h3>
            <p className="text-copy-16 text-muted-foreground">{side.text}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

function Format() {
  return (
    <Section id="program" divider className="scroll-mt-16">
      <SectionHeader label={<LabsLabel>The format</LabsLabel>} title="How it works" />
      <div className="mt-12 grid border-t border-l sm:grid-cols-2 md:mt-16 lg:grid-cols-4">
        {formatSpecs.map((spec) => (
          <div key={spec.number} className="flex flex-col gap-3 border-r border-b p-6 md:p-8">
            <p className="text-label-14 text-muted-foreground tabular-nums">{spec.number}</p>
            <h3 className="text-display-24 text-foreground">{spec.title}</h3>
            <p className="text-copy-16 text-muted-foreground">{spec.desc}</p>
            <p className="mt-auto pt-4 text-label-14 font-medium text-foreground">{spec.stat}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

function Journey() {
  return (
    <Section id="manifesto" divider className="scroll-mt-16">
      <SectionHeader
        label={<LabsLabel>The 8-week journey</LabsLabel>}
        title="Your roadmap to launch"
        className="mb-12 md:mb-16"
      />
      <JourneyTimeline />
    </Section>
  );
}

function Criteria() {
  const columns = [
    { label: 'Apply if', title: 'You should apply', items: criteria.apply, Icon: CheckIcon },
    {
      label: 'Don’t apply if',
      title: 'You shouldn’t apply',
      items: criteria.skip,
      Icon: XIcon,
    },
  ];
  return (
    <Section divider aria-labelledby="criteria-heading">
      <SectionHeader
        label={<LabsLabel>Candidate profile</LabsLabel>}
        title={<span id="criteria-heading">Are you the one?</span>}
        description="No MedTech experience needed. No connections required. Just the right mindset."
      />
      <div className="mt-12 grid border-t border-l md:mt-16 md:grid-cols-2">
        {columns.map(({ label, title, items, Icon }) => (
          <div key={label} className="flex flex-col gap-6 border-r border-b p-6 md:p-8">
            <div className="flex flex-col gap-1">
              <p className="text-label-13 text-muted-foreground">{label}</p>
              <h3 className="text-display-24 text-foreground">{title}</h3>
            </div>
            <ul className="flex flex-col gap-5">
              {items.map((item) => (
                <li key={item.title} className="flex gap-3">
                  <Icon
                    aria-hidden="true"
                    className={cn(
                      'mt-0.5 size-4 shrink-0',
                      Icon === CheckIcon ? 'text-success' : 'text-destructive',
                    )}
                  />
                  <div className="flex flex-col gap-1">
                    <span className="text-label-16 font-medium text-foreground">{item.title}</span>
                    <span className="text-copy-14 text-muted-foreground">{item.text}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}

function Finale() {
  return (
    <Section id="apply" divider aria-labelledby="apply-heading">
      <div className="flex flex-col items-center gap-8 text-center">
        <h2 id="apply-heading" className="text-display-40 text-foreground md:text-display-56">
          Stop reading. <span className="text-muted-foreground">Start building.</span>
        </h2>
        <ApplyLink location="finale" />
      </div>
    </Section>
  );
}

/**
 * START Labs (MedTech edition) microsite. Renders without the site chrome (see
 * `standaloneRoutes`). Labs has no CI palette, so it uses the main START Munich
 * tokens, pinned dark (`dark` on its root) whatever the visitor picked; its one
 * sub-brand trait is the mono `// label`. Also embedded elsewhere in an
 * iframe, hence the height reporter.
 */
export default function LabsContent() {
  return (
    <>
      <EmbedHeightReporter messageType="iframe-height" />
      <div className="dark min-h-svh overflow-x-clip bg-background text-foreground">
        <MicrositeHeader
          logo={<MicrositeHomeLogo />}
          name="START Labs"
          links={micrositeSections(navLinks, 'header')}
          skipTo="#about"
          action={
            <ApplyLink location="header" variant="contrast" size="default">
              Apply
            </ApplyLink>
          }
        />
        <Hero />
        <Problem />
        <Format />
        <Journey />
        <Criteria />
        <Faq
          id="faq"
          className="scroll-mt-16 border-t"
          title="Questions and answers"
          description="Everything you need to know before you apply."
          items={labsFaqs}
        />
        <Finale />
        <MicrositeFooter
          logo={<MicrositeFooterLogo />}
          name="START Labs"
          description="MedTech edition. Eight weeks, real clinical challenges, your own startup. Organised by START Munich and OneAIM."
          columns={micrositeFooterColumns(navLinks)}
          legal={<MicrositeLegal name="START Labs" />}
        />
      </div>
    </>
  );
}
