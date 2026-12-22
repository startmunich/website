import { CtaBand } from '@/components/blocks/cta-band';
import { Faq } from '@/components/blocks/faq';
import { HeroSplit } from '@/components/blocks/hero-split';
import { Photo } from '@/components/site/photo';
import { TextLink } from '@/components/site/text-link';
import { Badge } from '@/components/ui/badge';
import { Section, SectionHeader } from '@/components/ui/section';
import { trackClick } from '@/lib/analytics';
import { APPLICATIONS_CLOSED_AT, NEXT_INTAKE } from '@/lib/applications';
import { siteLinks } from '@/lib/site';

import { Countdown } from './Countdown';
import { WaitlistForm } from './WaitlistForm';

export const APPLICATION_URL = 'https://tally.so/r/Y5ND8N';

/** The application link (Tally), tagged `application_started` with where it was clicked. */
function applicationAction(location: 'hero_card' | 'bottom_cta') {
  return {
    label: 'Start application',
    href: APPLICATION_URL,
    external: true,
    linkProps: trackClick('application_started', { location }),
  };
}

/** Applications close at midnight on 25 October; the countdown runs to the last second. */
const DEADLINE = APPLICATIONS_CLOSED_AT - 1000;

export type ApplicationState = 'live' | 'closed' | 'upcoming';

const reasons = [
  {
    title: 'Values over grades',
    image: '/join-start/volleyball.png',
    alt: 'START Munich members playing volleyball',
    text: "No one here cares about your GPA. What matters is the courage to share an idea and the drive to make it real. That's how programmers end up brainstorming with psychologists, and musicians sketch out business models. Different worlds, same fire.",
  },
  {
    title: 'No playbook',
    image: '/memberJourney/SF-opt.png',
    alt: 'START Munich members on the Bay Area trip',
    text: 'The Bay Area trip, START Labs and the Hacking Legal hackathon were never assigned. They started as ideas someone cared enough to make real. No hierarchy, no bureaucracy: people taking the leap and building things that matter.',
  },
  {
    title: 'Failure celebrated',
    image: '/events/eventCards/fail-opt.jpg',
    alt: 'A speaker at Founder Fail Tales',
    text: "At events like Founder Fail Tales, screw-ups don't get buried. We hand failures the mic, laugh at them together and learn out loud. If you never fail, you never dared to build.",
  },
  {
    title: 'A global network that stays',
    image: '/join-start/start-summit.jpeg',
    alt: 'START Network members at START Summit',
    text: "START doesn't end when you leave Munich. It stays with you through new ventures, new cities and new chapters. You'll find co-founders, investors and friends across the world.",
  },
];

function steps(state: ApplicationState) {
  return [
    {
      title: 'Apply',
      text:
        state === 'live'
          ? 'Applications open once per semester. This round closes on 25 October 2026.'
          : `Applications open once per semester. ${NEXT_INTAKE}`,
    },
    {
      title: 'Sprint',
      text: 'Your first step is the Sprint: 30 days to turn a raw idea into an MVP and pitch it to a jury.',
    },
    {
      title: 'Departments',
      text: 'Then you join the departments, the heart of START, where you keep building, drive projects and shape the community.',
    },
  ];
}

const faqs = [
  {
    question: 'Who can apply?',
    answer:
      "Students at Munich's universities, including TUM, LMU and HM. Programmers, psychologists and musicians all find their place here.",
  },
  {
    question: 'Do my grades matter?',
    answer: 'No. What matters is the courage to share an idea and the drive to make it real.',
  },
  {
    question: 'When can I apply?',
    answer: `Applications open once per semester. The winter semester 2026 round ran from 1 to 25 October 2026. ${NEXT_INTAKE}`,
  },
  {
    question: 'What happens after I join?',
    answer:
      'You start with the Sprint: 30 days to take a raw idea to an MVP and a pitch in front of a jury. Then you join a department, drive projects and help run the community. Some members go on to launch startups; everyone learns by doing.',
  },
  {
    question: 'How do I hear when applications open?',
    answer:
      "Join the waitlist on this page and we'll email you when applications reopen. New dates also go out on LinkedIn and Instagram.",
  },
];

const HERO_TITLE = (
  <>
    Join START Munich.{' '}
    <span className="text-muted-foreground">
      Start building with Munich&apos;s student founders.
    </span>
  </>
);

const HERO_DESCRIPTION =
  "Become part of Germany's leading student-run entrepreneurship initiative: hands-on experience, founders and investors to learn from, and Munich's most ambitious students to build with.";

/**
 * `/join-start/2026` (start-brand apply recipe): hero-split with the application status, the
 * video, what makes START different, how it works, FAQ, and the waitlist form (or, while
 * applications are open, a closing CTA). A Server Component; the countdown, waitlist form and
 * click tracking (`linkProps`) is declarative.
 */
export default function JoinStartContent({ state }: { state: ApplicationState }) {
  const live = state === 'live';

  return (
    <>
      <HeroSplit
        title={HERO_TITLE}
        description={HERO_DESCRIPTION}
        actions={
          live
            ? [applicationAction('hero_card')]
            : [{ label: 'Join the waitlist', href: '#waitlist' }]
        }
      >
        {live ? (
          <Countdown closesAt={DEADLINE} />
        ) : (
          <div className="flex flex-col gap-3 border-y py-5 sm:flex-row sm:items-center">
            <Badge variant="outline">
              {state === 'closed' ? 'Applications closed' : 'Opening soon'}
            </Badge>
            <p className="text-copy-16 text-muted-foreground">
              {state === 'closed'
                ? `Winter semester 2026 applications closed on 25 October. ${NEXT_INTAKE}`
                : NEXT_INTAKE}
            </p>
          </div>
        )}
      </HeroSplit>

      <Section id="video" divider>
        <div className="flex flex-col gap-12">
          <SectionHeader title="How to apply, step by step" />
          <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-surface-subtle shadow-border">
            <iframe
              src="https://www.youtube.com/embed/T63USk9W_IY"
              title="START Munich application video"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="absolute inset-0 size-full"
            />
          </div>
        </div>
      </Section>

      <Section id="why" divider>
        <div className="flex flex-col gap-12">
          <SectionHeader
            title="What makes START different"
            description="More than a student initiative: a place to start companies, with people who take the leap."
            align="split"
          />
          <ul className="grid grid-cols-1 gap-x-6 gap-y-12 md:grid-cols-2">
            {reasons.map((reason) => (
              <li key={reason.title} className="flex flex-col gap-4">
                <Photo
                  src={reason.image}
                  alt={reason.alt}
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="aspect-2/1"
                />
                <h3 className="text-heading-20 text-foreground">{reason.title}</h3>
                <p className="max-w-[60ch] text-copy-16 text-muted-foreground">{reason.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section id="how-it-works" divider>
        <div className="flex flex-col gap-12">
          <SectionHeader
            title="How it works"
            description="Some members go on to launch startups. Everyone learns by doing."
            align="split"
          />
          <Photo
            src="/join-start/jumpstart.png"
            alt="New START Munich members at a team meeting"
            sizes="100vw"
            className="aspect-2/1 sm:aspect-4/1"
          />
          <ol className="grid-ruled grid-cols-1 md:grid-cols-3">
            {steps(state).map((step, index) => (
              <li key={step.title} className="flex flex-col gap-3 p-6 md:p-8">
                <span className="text-label-14 text-muted-foreground tabular-nums">
                  Step {index + 1}
                </span>
                <h3 className="text-heading-20 text-foreground">{step.title}</h3>
                <p className="text-copy-16 text-muted-foreground">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Faq
        className="border-t"
        title="Questions"
        description={
          <>
            Anything else?{' '}
            <TextLink href={siteLinks.contact} external>
              Contact us
            </TextLink>
          </>
        }
        items={faqs}
      />

      {live ? (
        <CtaBand
          title="Ready to start?"
          description="Applications only open once per semester."
          actions={[applicationAction('bottom_cta')]}
        />
      ) : (
        <Section id="waitlist" divider className="scroll-mt-(--header-height)">
          <div className="grid-page items-start gap-y-10">
            <div className="col-span-full lg:col-span-5">
              <SectionHeader
                title="Hear first when applications open"
                description="Leave your email and we'll write as soon as the next round opens."
              />
            </div>
            <div className="col-span-full lg:col-span-6 lg:col-start-7">
              <WaitlistForm />
            </div>
          </div>
        </Section>
      )}
    </>
  );
}
