import type { Metadata } from 'next';
import Image from 'next/image';

import { Faq, type FaqItem } from '@/components/blocks/faq';
import { StatsRow } from '@/components/blocks/stats-row';
import { FramedVideo } from '@/components/site/framed-video';
import { MicrositeFooter, MicrositeHeader } from '@/components/site/microsite-chrome';
import { buttonVariants } from '@/components/ui/button';
import { Container, Section, SectionHeader } from '@/components/ui/section';
import { cn } from '@/lib/utils';

import BrevoForm from './BrevoForm';

export const metadata: Metadata = {
  title: 'Join the Waitlist for START Hack Munich 2026',
  description:
    "Munich's most entrepreneurial hackathon. From hello world to hello users in 24 hours, built small and shown proud. 250 builders, one weekend. Join the 2026 waitlist.",
  alternates: { canonical: 'https://www.startmunich.de/eventpage/rtsh' },
  openGraph: {
    url: 'https://www.startmunich.de/eventpage/rtsh',
    title: 'START Hack Munich 2026 | START Munich',
    description:
      'From hello world to hello users in 24 hours. 250 builders, one weekend at TU Munich. Join the 2026 waitlist.',
    type: 'website',
    images: [
      {
        url: '/eventpage/rtsh/og-image.jpg',
        width: 1200,
        height: 800,
        alt: 'START Hack Munich 2026: 24 hours from idea to demo',
      },
    ],
  },
};

const facts = [
  { label: 'When', value: '21–22 Nov 2026', sub: 'Saturday–Sunday' },
  { label: 'Where', value: 'Audimax', sub: 'TU Munich' },
  { label: 'Who', value: '250 builders', sub: 'All fields welcome' },
  { label: 'Format', value: '24-hour build', sub: 'Demo on stage' },
];

const stats = [
  { value: '24h', label: 'To build' },
  { value: '250', label: 'Builders' },
  { value: '1', label: 'Demo you’re proud of' },
];

const challengePartners = [
  { name: 'QuantCo', logo: '/eventpage/rtsh/quantco_logo.svg' },
  { name: 'revel8', logo: '/eventpage/rtsh/revel8_logo.svg' },
];

const navLinks = [
  { label: 'About', href: '#about' },
  { label: 'Partners', href: '#partners' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Waitlist', href: '#waitlist' },
];

const mailClass = 'font-medium text-foreground underline underline-offset-4';

const faqs: FaqItem[] = [
  {
    question: "What's the waitlist?",
    answer:
      'Applications for the hackathon open on Luma in October 2026, with limited spots. Join the waitlist now and we’ll get you in first when it goes live, before the wider announcement.',
  },
  {
    question: 'When and where will the hackathon take place?',
    answer:
      '21–22 November 2026 (Saturday–Sunday), in the Audimax at TU München, Arcisstraße 21, 80333 Munich. The full schedule and the challenges drop closer to the day.',
  },
  {
    question: 'Who can join?',
    answer:
      'Any student with curiosity and a spark of creativity. Whether you’re studying engineering, computer science, physics, math, business, or management, if you love solving real-world problems, this hackathon is for you.',
  },
  {
    question: 'What does it cost, and what do I bring?',
    answer:
      'Taking part is free. Bring a laptop, a charger and a good mood. We’ve got the food, drinks and the space. A blanket helps if you plan to build through the night.',
  },
  {
    question: 'Do I need to have a team in advance?',
    answer:
      'No. You can apply solo. We’ll have a matchmaking session at the start of the event, so there’s plenty of time to find your dream team.',
  },
  {
    question: 'Can I participate alone?',
    answer:
      'You can apply alone, but you’ll need a team to compete. Don’t worry, we’ll help you find one.',
  },
  {
    question: 'Still have questions?',
    answer: (
      <>
        Talk to us any time:{' '}
        <a className={mailClass} href="mailto:s.nalliboyana@startmunich.de">
          s.nalliboyana@startmunich.de
        </a>{' '}
        or{' '}
        <a className={mailClass} href="mailto:s.park@startmunich.de">
          s.park@startmunich.de
        </a>
        .
      </>
    ),
  },
];

/**
 * START Hack Munich microsite (unrouted while the event is between editions;
 * `/eventpage/rtsh` redirects elsewhere). Everything inside `.theme-hack`
 * picks up the START Hack sub-brand and stays dark.
 */
export default function RtshPage() {
  return (
    <div className="theme-hack min-h-svh overflow-x-clip">
      <MicrositeHeader
        name="START Hack Munich 2026"
        shortName="START Hack"
        links={navLinks}
        skipTo="#about"
        action={
          <a
            href="#waitlist"
            className={cn(buttonVariants({ variant: 'contrast' }), 'rounded-full')}
          >
            Join the waitlist
          </a>
        }
      />

      <section aria-labelledby="rtsh-title">
        <Container>
          <div className="grid-page gap-y-8 pt-16 pb-12 md:pt-24 lg:pt-32 lg:pb-16">
            <h1
              id="rtsh-title"
              className="col-span-full text-display-40 text-foreground md:text-display-56 lg:col-span-7 lg:text-display-64"
            >
              START Hack Munich 2026
              <span className="block text-muted-foreground">
                From hello world to hello users in 24 hours.
              </span>
            </h1>
            <div className="col-span-full flex flex-col gap-8 lg:col-span-4 lg:col-start-9 lg:self-end">
              <p className="text-copy-18 text-muted-foreground">
                Munich&rsquo;s most entrepreneurial hackathon is back. 250 builders, one weekend,
                real challenges from real startups, 21–22 November 2026 at the TUM Audimax.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <a href="#waitlist" className={cn(buttonVariants({ size: 'xl' }), 'rounded-full')}>
                  Join the waitlist
                </a>
                <a
                  href="#faq"
                  className={cn(buttonVariants({ variant: 'outline', size: 'xl' }), 'rounded-full')}
                >
                  Read the FAQ
                </a>
              </div>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg bg-border shadow-border md:grid-cols-4">
            {facts.map((fact) => (
              <div key={fact.label} className="flex flex-col gap-1 bg-background p-4 md:p-6">
                <dt className="text-label-13 text-muted-foreground">{fact.label}</dt>
                <dd className="flex flex-col gap-0.5">
                  <span className="text-label-16 font-medium text-foreground tabular-nums md:text-label-18">
                    {fact.value}
                  </span>
                  <span className="text-label-13 text-muted-foreground">{fact.sub}</span>
                </dd>
              </div>
            ))}
          </dl>
          <FramedVideo
            src="/eventpage/rtsh/green-video.mp4"
            poster="/eventpage/rtsh/og-image.jpg"
            label="Teams building at START Hack Munich"
            className="mt-4"
          />
        </Container>
      </section>

      <Section id="about" className="scroll-mt-16">
        <SectionHeader
          align="split"
          label="About"
          title="Turn a simple idea into something people can click."
          description="START Hack Munich brings together 250 builders from all fields and backgrounds to solve real-world challenges in just 24 hours. We help you keep the scope tight, mentors jump in when you are stuck, and the room stays friendly and focused. You prototype, test with people nearby, and polish just enough to show it. No experience required: bring your laptop and curiosity. By the end you can say hello users for real, with a demo you are proud to share and a path to keep going."
        />
        <StatsRow items={stats} className="mt-12 md:mt-16" />
      </Section>

      <Section id="partners" divider aria-labelledby="partners-heading" className="scroll-mt-16">
        <SectionHeader
          title={<span id="partners-heading">Challenge partners</span>}
          description="The companies setting this year’s challenges. More to be announced."
        />
        <ul className="mt-12 grid grid-cols-2 border-t border-l md:grid-cols-4">
          {challengePartners.map((partner) => (
            <li
              key={partner.name}
              className="flex aspect-3/2 items-center justify-center border-r border-b p-6"
            >
              <Image
                src={partner.logo}
                alt={partner.name}
                width={240}
                height={90}
                className="h-10 w-auto max-w-full object-contain"
              />
            </li>
          ))}
          {['first', 'second'].map((slot) => (
            <li
              key={slot}
              className="flex aspect-3/2 items-center justify-center border-r border-b p-6 text-label-14 text-muted-foreground"
            >
              Coming soon
            </li>
          ))}
        </ul>
      </Section>

      <Faq id="faq" className="scroll-mt-16 border-t" title="Questions and answers" items={faqs} />

      <Section id="waitlist" divider aria-labelledby="waitlist-heading" className="scroll-mt-16">
        <div className="grid-page gap-y-10">
          <div className="col-span-full flex flex-col gap-4 lg:col-span-5">
            <p className="text-label-14 font-medium text-muted-foreground">Limited to 250 spots</p>
            <h2
              id="waitlist-heading"
              className="text-display-32 text-foreground md:text-display-48"
            >
              Sign up for the waiting list
            </h2>
            <p className="text-copy-18 text-muted-foreground">
              The waitlist gets first pick. Register now, and we&rsquo;ll bring you in the moment
              applications open.
            </p>
          </div>
          <div className="col-span-full flex justify-center rounded-lg bg-card p-4 shadow-border sm:p-8 lg:col-span-6 lg:col-start-7">
            <BrevoForm />
          </div>
        </div>
      </Section>

      <MicrositeFooter
        name="START Hack Munich 2026"
        description="Munich’s most entrepreneurial hackathon: 250 builders, 24 hours, 21–22 November 2026 at the TUM Audimax."
        links={navLinks}
      />
    </div>
  );
}
