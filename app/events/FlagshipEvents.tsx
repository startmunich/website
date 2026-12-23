import { Photo } from '@/components/site/photo';
import { TextLink } from '@/components/site/text-link';
import { siteLinks } from '@/lib/site';
import { cn } from '@/lib/utils';

/**
 * START Munich's flagship formats, each with its own page or site. Facts come from those pages'
 * own copy (RTSS and Labs metadata, the Hack League listing, the member journey).
 */
const FLAGSHIPS = [
  {
    title: 'Road to START Summit',
    description:
      "START Munich's DeepTech pitching competition, with 300+ founders, investors and students in the room.",
    image: '/events/eventCards/summit-opt.jpg',
    alt: 'A founder pitching on stage at the Road to START Summit',
    link: { label: 'Road to START Summit', href: '/eventpage/rtss' },
  },
  {
    title: 'START Hack League',
    description:
      'The START Hack League stops in Munich for two days of building at the TUM Audimax.',
    image: '/events/eventCards/hack-opt.jpg',
    alt: 'Teams building at a START hackathon',
    link: { label: 'START Hack League', href: siteLinks.hackLeague, external: true },
  },
  {
    title: 'START Labs',
    description:
      'Build a startup in 8 weeks around real clinical challenges from hospitals and health-tech partners.',
    image: '/events/eventCards/labs-opt.jpg',
    alt: 'Participants at a START Labs session',
    link: { label: 'START Labs', href: '/labs' },
  },
  {
    title: 'Bay Area trip',
    description: 'Two weeks and 20+ curated visits to startups, VCs and labs in Silicon Valley.',
    image: '/memberJourney/SF-opt.png',
    alt: 'START Munich members on the Bay Area trip',
    link: { label: 'Bay Area trip', href: '/eventpage/bayarea' },
  },
  {
    title: 'Munich Hacking Legal',
    description: "A hackathon that started as one member's idea and grew into its own event.",
    image: '/events/eventCards/legal-opt.jpg',
    alt: 'Participants at Munich Hacking Legal',
    link: { label: 'Munich Hacking Legal', href: siteLinks.hackingLegal, external: true },
  },
] as const;

export function FlagshipEvents() {
  return (
    <ul className="grid-ruled grid-cols-1 sm:grid-cols-2 lg:grid-cols-6">
      {FLAGSHIPS.map((item, index) => (
        <li
          key={item.title}
          className={cn(
            'flex flex-col gap-4 p-6 md:p-8',
            index < 2 ? 'lg:col-span-3' : 'lg:col-span-2',
            // The fifth card spans the two-column tablet row: photo left, text right.
            index === 4 && 'sm:col-span-2 sm:max-lg:grid sm:max-lg:grid-cols-2 sm:max-lg:gap-x-8',
          )}
        >
          <Photo
            src={item.image}
            alt={item.alt}
            sizes={
              index < 2
                ? '(max-width: 640px) 100vw, 50vw'
                : '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw'
            }
            className={cn('aspect-3/2', index === 4 && 'sm:max-lg:row-span-3')}
          />
          <div className="flex flex-col gap-2">
            <h3 className="text-heading-20 text-foreground">{item.title}</h3>
            <p className="text-copy-14 text-muted-foreground md:text-copy-16">{item.description}</p>
          </div>
          <TextLink
            href={item.link.href}
            external={'external' in item.link}
            className="mt-auto self-start"
          >
            Learn more
            {/* The visible text stays at the start of the name (WCAG 2.5.3). */}
            <span className="sr-only">
              {` about ${item.link.label}${'external' in item.link ? ' (opens in a new tab)' : ''}`}
            </span>
          </TextLink>
        </li>
      ))}
    </ul>
  );
}
