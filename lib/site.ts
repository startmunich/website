/**
 * Site-wide links and navigation. The header, mobile menu and footer all render
 * from this file, so a new page or a changed URL is a one-line edit here.
 *
 * The shapes match the START Munich UI `site-header` and `site-footer` blocks
 * (`components/blocks/`), so the chrome passes them straight through.
 */
import type { SiteFooterColumn, SiteFooterLink } from '@/components/blocks/site-footer';
import type { SiteHeaderAction, SiteHeaderItem } from '@/components/blocks/site-header';

export const siteLinks = {
  deals: 'https://deals.startmunich.de',
  linkedin: 'https://www.linkedin.com/company/start-munich/',
  instagram: 'https://www.instagram.com/startmunich/',
  jobs: 'https://jobs.startmunich.de/jobs',
  donate: 'https://buy.stripe.com/6oE16k2dg6gz3n2145',
  contact: 'https://tally.so/r/w7WY0a',
  hackLeague: 'https://app.hackleague.org/events/start?chapter=munich',
  europeEmbodied: 'https://europe-embodied.com/',
  hackingLegal: 'https://www.hacking-legal.org/',
  isarUnfiltered: 'https://www.isarunfiltered.eu',
  hetzner:
    'https://www.hetzner.com/de?mtm_campaign=START-Munich&mtm_medium=referral&mtm_content=sponsoring_link',
} as const;

/** Header navigation: at most five items; groups open the typographic mega menu. */
export const mainNav: SiteHeaderItem[] = [
  {
    label: 'Community',
    groups: [
      {
        label: 'Community',
        links: [
          { label: 'About START Munich', href: '/about-us' },
          { label: 'Member journey', href: '/member-journey' },
          { label: 'Members', href: '/members' },
          { label: 'Member network', href: '/member-network' },
        ],
      },
      {
        label: 'Get involved',
        links: [
          { label: 'Apply', href: '/apply' },
          { label: 'Jobs', href: siteLinks.jobs, external: true },
          { label: 'Donate', href: siteLinks.donate, external: true },
        ],
      },
    ],
  },
  { label: 'Startups', href: '/startups' },
  {
    label: 'Events',
    groups: [
      {
        label: 'Events',
        links: [
          { label: 'All events', href: '/events' },
          { label: 'News', href: '/news' },
        ],
      },
      {
        label: 'Flagships',
        links: [
          { label: 'Road to START Summit', href: '/eventpage/rtss' },
          { label: 'START Hack League', href: siteLinks.hackLeague, external: true },
          { label: 'START Labs', href: '/labs' },
          { label: 'Bay Area trip', href: '/eventpage/bayarea' },
        ],
      },
      {
        label: 'Community events',
        links: [
          { label: 'Europe Embodied', href: siteLinks.europeEmbodied, external: true },
          { label: 'Munich Hacking Legal', href: siteLinks.hackingLegal, external: true },
          { label: 'Isar Unfiltered', href: siteLinks.isarUnfiltered, external: true },
        ],
      },
    ],
  },
  {
    label: 'Partners',
    groups: [
      {
        label: 'Partners',
        links: [
          { label: 'Our partners', href: '/partners' },
          { label: 'Become a partner', href: siteLinks.deals, external: true },
        ],
      },
    ],
  },
  { label: 'News', href: '/news' },
];

/**
 * Header actions. Both quiet: the header sits in every viewport, so a pink
 * action here would compete with each page's own one pink action (start-brand
 * rule 2). The page's hero or closing band carries the pink.
 */
export const headerActions: SiteHeaderAction[] = [
  { label: 'Jobs', href: siteLinks.jobs, variant: 'ghost', external: true },
  { label: 'Apply', href: '/apply', variant: 'outline' },
];

/** Footer sitemap columns. */
export const footerColumns: SiteFooterColumn[] = [
  {
    title: 'Community',
    links: [
      { label: 'About START Munich', href: '/about-us' },
      { label: 'Member journey', href: '/member-journey' },
      { label: 'Members', href: '/members' },
      { label: 'Member network', href: '/member-network' },
      { label: 'Apply', href: '/apply' },
    ],
  },
  {
    title: 'Startups',
    links: [
      { label: 'All startups', href: '/startups' },
      { label: 'Jobs', href: siteLinks.jobs, external: true },
    ],
  },
  {
    title: 'Events',
    links: [
      { label: 'All events', href: '/events' },
      { label: 'Road to START Summit', href: '/eventpage/rtss' },
      { label: 'START Hack League', href: siteLinks.hackLeague, external: true },
      { label: 'START Labs', href: '/labs' },
      { label: 'Bay Area trip', href: '/eventpage/bayarea' },
    ],
  },
  {
    title: 'Partners',
    links: [
      { label: 'Our partners', href: '/partners' },
      { label: 'Become a partner', href: siteLinks.deals, external: true },
      { label: 'Donate', href: siteLinks.donate, external: true },
    ],
  },
  {
    title: 'News',
    links: [
      { label: 'Latest news', href: '/news' },
      { label: 'LinkedIn', href: siteLinks.linkedin, external: true },
      { label: 'Instagram', href: siteLinks.instagram, external: true },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Legal notice', href: '/legal-notice' },
      { label: 'Privacy policy', href: '/privacy-policy' },
      { label: 'Contact', href: siteLinks.contact, external: true },
    ],
  },
];

/** Small links in the footer's bottom row. */
export const footerMeta: SiteFooterLink[] = [
  { label: 'Hosted by Hetzner', href: siteLinks.hetzner, external: true },
];

/**
 * Routes that render without the site header and footer because they bring their
 * own chrome: standalone event microsites, and the newsletter page in the classic look.
 */
export const standaloneRoutes = ['/eventpage/rtss', '/labs', '/newsletter'];
