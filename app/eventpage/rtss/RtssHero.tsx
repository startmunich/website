import { getImageProps } from 'next/image';

import { HeroSplit } from '@/components/blocks/hero-split';
import { trackClick } from '@/lib/analytics';

import { rtssConfig } from './rtss-data';
import { rtssImage } from './rtss-ui';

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
  { label: 'Next edition', value: rtssConfig.edition },
  { label: 'Date', value: 'Coming soon' },
  { label: 'Venue', value: 'Coming soon' },
  { label: 'Format', value: 'Pitches, keynote, panel' },
];

/**
 * The opener (`hero-split`): the claim and the one ticket action, the facts as
 * a ruled row, then the event artwork as a framed poster. Static: the artwork
 * is the moment, nothing moves.
 */
export default function RtssHero() {
  return (
    <HeroSplit
      title={
        <>
          {rtssConfig.title}
          <span className="block text-muted-foreground">Munich&rsquo;s deep tech pitch night.</span>
        </>
      }
      description="Startups pitch for a place at START Summit in St. Gallen, with a keynote, a founder panel and booths around them. Food and drinks are included."
      actions={[
        {
          label: 'Tickets',
          href: rtssConfig.ticketUrl,
          linkProps: trackClick('ticket_cta_clicked', { page: 'rtss', location: 'hero' }),
        },
        { label: 'See the schedule', href: '#schedule' },
      ]}
    >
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
    </HeroSplit>
  );
}
