import { getImageProps } from 'next/image';

import { buttonVariants } from '@/components/ui/button';
import { Container } from '@/components/ui/section';
import { cn } from '@/lib/utils';

import { rtssConfig } from './rtss-data';
import { rtssImage, TicketsLink } from './rtss-ui';

const HERO_ALT = 'White RTSS lettering layered through a robotic hand on midnight blue';

const heroBase = {
  alt: HERO_ALT,
  fill: true,
  quality: 100,
  loading: 'eager',
  fetchPriority: 'high',
} as const;

/** The wide crop, for anything 640px and up. */
const { props: desktopHero } = getImageProps({
  ...heroBase,
  src: rtssImage('hero-desktop.png'),
  sizes: '(max-width: 1448px) 100vw, 1400px',
});

/** The portrait crop of the same composition, for phones. */
const { props: mobileHero } = getImageProps({
  ...heroBase,
  src: rtssImage('hero-mobile.png'),
  sizes: '100vw',
});

const facts = [
  { label: 'Date', value: rtssConfig.longDate },
  { label: 'Doors', value: '17:00' },
  { label: 'Venue', value: 'Freiheitshalle, Munich' },
  { label: 'Format', value: 'Pitches, keynote, panel' },
];

/**
 * The opener: the claim and the one ticket action, the facts as a ruled row,
 * then the event artwork as a framed poster. Static: the artwork is the
 * moment, nothing moves.
 */
export default function RtssHero() {
  return (
    <section aria-labelledby="rtss-title">
      <Container>
        <div className="grid-page gap-y-8 pt-16 pb-12 md:pt-24 lg:pt-32 lg:pb-16">
          <h1
            id="rtss-title"
            className="col-span-full text-display-40 text-foreground md:text-display-56 lg:col-span-7 lg:text-display-64"
          >
            {rtssConfig.title}
            <span className="block text-muted-foreground">
              Munich&rsquo;s deep tech pitch night.
            </span>
          </h1>
          <div className="col-span-full flex flex-col gap-8 lg:col-span-4 lg:col-start-9 lg:self-end">
            <p className="text-copy-18 text-muted-foreground">
              Startups pitch for a place at START Summit in St. Gallen, with a keynote, a founder
              panel and booths around them. Food and drinks are included.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <TicketsLink location="hero" />
              <a
                href="#schedule"
                className={cn(buttonVariants({ variant: 'outline', size: 'xl' }), 'rounded-full')}
              >
                See the schedule
              </a>
            </div>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg bg-border shadow-border md:grid-cols-4">
          {facts.map((fact) => (
            <div key={fact.label} className="flex flex-col gap-1 bg-background p-4 md:p-6">
              <dt className="text-label-13 text-muted-foreground">{fact.label}</dt>
              <dd className="text-label-16 font-medium text-foreground tabular-nums md:text-label-18">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>

        {/* One <picture>, not two <Image>s, so each viewport downloads exactly one
            crop; the preload covers the phone crop that <picture> would only find
            late. */}
        <link
          rel="preload"
          as="image"
          href={mobileHero.src}
          imageSrcSet={mobileHero.srcSet}
          imageSizes="100vw"
          media="(max-width: 639px)"
        />
        <div className="relative mt-4 aspect-4/5 overflow-hidden rounded-lg bg-brand-stratos shadow-border sm:aspect-video">
          <picture>
            <source media="(max-width: 639px)" srcSet={mobileHero.srcSet} sizes="100vw" />
            <img {...desktopHero} alt={HERO_ALT} className="object-cover" />
          </picture>
        </div>
      </Container>
    </section>
  );
}
