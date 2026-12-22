import { CtaBand } from '@/components/blocks/cta-band';
import { HeroSplit } from '@/components/blocks/hero-split';
import { TestimonialGrid } from '@/components/blocks/testimonial-grid';
import { EmbedHeightReporter } from '@/components/site/embed-height-reporter';
import { joinAction } from '@/components/site/join-action';
import { Photo } from '@/components/site/photo';
import { TextLink } from '@/components/site/text-link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Section, SectionHeader } from '@/components/ui/section';
import { getMemberStories } from '@/lib/sanityContent';

import { memberStories, timelineEvents } from './data';
import { DepartmentPicker } from './DepartmentPicker';
import { InternalEvents } from './InternalEvents';

const PEOPLE_CONTACT = 'https://tally.so/r/mZNxV0';

const specials = [
  {
    title: 'START goes Bay Area',
    image: '/memberJourney/SF-opt.png',
    alt: 'San Francisco and the Bay Area',
    body: 'Once a year, 20 selected members spend two weeks in the San Francisco Bay Area. Curated visits to partner companies, research labs and VC firms build our ties with founders, researchers and investors there.',
    link: { label: 'About the trip', href: '/eventpage/bayarea' },
  },
  {
    title: 'Research stay at Cambridge',
    image: '/memberJourney/cambridge-aerial-opt.png',
    alt: 'Aerial view of Cambridge',
    body: 'A research stay with our partners at the University of Cambridge and the Technical University of Munich: academic resources, mentorship from researchers and a chance to contribute to current research.',
  },
];

function Portrait({ name, src }: { name: string; src?: string }) {
  return (
    <Avatar className="size-12">
      {src && <AvatarImage src={src} alt="" className="object-cover" />}
      <AvatarFallback>{name.slice(0, 1)}</AvatarFallback>
    </Avatar>
  );
}

export default async function MemberJourneyContent() {
  // Hand-picked alumni stories from this repo first, then any added in Sanity (`memberStory`).
  const cmsStories = await getMemberStories();
  const curatedNames = new Set(memberStories.map((story) => story.name));
  const stories = [
    ...memberStories.map((story) => ({
      quote: story.story,
      name: story.name,
      role: `${story.role}, ${story.company.replace(' | ', ' and ')}`,
      media: <Portrait name={story.name} src={story.image} />,
    })),
    ...cmsStories
      .filter((story) => !curatedNames.has(story.name))
      .map((story) => ({
        quote: story.quote,
        name: story.name,
        role: story.role,
        media: <Portrait name={story.name} src={story.portraitUrl} />,
      })),
  ];
  const join = joinAction();

  return (
    <>
      <EmbedHeightReporter />

      <HeroSplit
        title={
          <>
            Your START Munich journey.{' '}
            <span className="text-muted-foreground">From applicant to alumni.</span>
          </>
        }
        description="Become a member and spend at least two active semesters contributing to the community: build in START Sprint, take on a department, then stay in the network for good."
        actions={[join, { label: 'Contact the people team', href: PEOPLE_CONTACT, external: true }]}
      >
        <Photo
          src="/memberJourney/hero-opt.png"
          alt="START Munich members working together"
          sizes="(max-width: 1440px) 100vw, 1400px"
          priority
          className="aspect-[4/3] md:aspect-[21/9]"
        />
      </HeroSplit>

      <Section id="milestones" divider>
        <div className="flex flex-col gap-12">
          <SectionHeader
            title="Five milestones in two semesters"
            description="What happens between your application and becoming START alumni."
            align="split"
          />
          <ol className="grid-ruled grid-cols-1 md:grid-cols-2 md:max-lg:last-row-span-2 lg:grid-cols-5">
            {timelineEvents.map((event, index) => (
              <li key={event.id} className="flex flex-col gap-4 p-6">
                <span className="text-label-14-mono text-muted-foreground">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="text-heading-20 text-foreground">{event.title}</h3>
                <p className="text-copy-14 text-muted-foreground">{event.description}</p>
                <ul className="mt-2 flex flex-col gap-2 border-t pt-4">
                  {event.details.map((detail) => (
                    <li key={detail} className="text-copy-14 text-foreground">
                      {detail}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section id="departments" divider>
        <div className="flex flex-col gap-12">
          <SectionHeader
            title="Where you fit"
            description="START Munich is completely student-run. Choose one of five departments and shape what happens here."
            align="split"
          />
          <DepartmentPicker />
        </div>
      </Section>

      <Section id="internal-events" divider>
        <div className="flex flex-col gap-12">
          <SectionHeader
            title="Community life"
            description="The regular formats that bring members together, from the Monthly to builders' weekends."
            align="split"
          />
          <InternalEvents />
        </div>
      </Section>

      <Section id="specials" divider>
        <div className="flex flex-col gap-12">
          <SectionHeader
            title="Only for members"
            description="Opportunities that come with being an active START Munich member."
            align="split"
          />
          <div className="grid grid-cols-1 gap-x-6 gap-y-12 md:grid-cols-2">
            {specials.map((special) => (
              <article key={special.title} className="flex flex-col gap-6">
                <Photo
                  src={special.image}
                  alt={special.alt}
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="aspect-[16/10]"
                />
                <div className="flex flex-col gap-3">
                  <h3 className="text-display-24 text-foreground">{special.title}</h3>
                  <p className="max-w-[65ch] text-copy-16 text-muted-foreground">{special.body}</p>
                  {special.link && (
                    <TextLink href={special.link.href} className="mt-1 self-start">
                      {special.link.label}
                    </TextLink>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </Section>

      {stories.length > 0 && (
        <Section id="stories" divider>
          <div className="flex flex-col gap-12">
            <SectionHeader
              title="Member stories"
              description="Members and alumni on what START Munich gave them."
              align="split"
            />
            <TestimonialGrid items={stories} />
          </div>
        </Section>
      )}

      <CtaBand
        className="border-t"
        title="Start your journey"
        description="Applications open every April and October: a written application, then two interviews on the same day."
        actions={[join, { label: 'About START Munich', href: '/about-us' }]}
      />
    </>
  );
}
