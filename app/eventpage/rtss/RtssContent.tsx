import { MicrositeFooter, MicrositeHeader } from '@/components/site/microsite-chrome';
import { trackClick } from '@/lib/analytics';

import { navItems, rtssConfig } from './rtss-data';
import { TicketsLink } from './rtss-ui';
import RtssAbout from './RtssAbout';
import RtssFaq from './RtssFaq';
import RtssGallery from './RtssGallery';
import RtssHero from './RtssHero';
import RtssPartners from './RtssPartners';
import RtssSchedule from './RtssSchedule';
import RtssSpeakers from './RtssSpeakers';
import RtssTickets from './RtssTickets';

/**
 * Road to START Summit microsite, on the START Summit sub-brand
 * (`.theme-summit` re-maps the tokens and keeps it dark whatever the visitor
 * picked). A Server Component: the tabs, dialogs and accordion are the only
 * client islands. Static content lives in `rtss-data.ts`.
 */
export default function RtssContent() {
  return (
    <div className="theme-summit min-h-svh overflow-x-clip">
      <MicrositeHeader
        name={rtssConfig.title}
        shortName="RTSS"
        links={navItems}
        skipTo="#about"
        trackPage="rtss"
        action={<TicketsLink location="header" variant="contrast" size="default" />}
      />
      <RtssHero />
      <RtssAbout />
      <RtssSpeakers />
      <RtssSchedule />
      <RtssGallery />
      <RtssPartners />
      <RtssFaq />
      <RtssTickets />
      <MicrositeFooter
        name={rtssConfig.title}
        description="START Munich’s deep tech pitching competition, on the road to START Summit in St. Gallen."
        links={navItems}
        trackPage="rtss"
        meta={
          <a
            href={rtssConfig.directionsUrl}
            {...trackClick('directions_clicked', { page: 'rtss' })}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-sm hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            {rtssConfig.venue} ↗<span className="sr-only"> (opens in a new tab)</span>
          </a>
        }
      />
    </div>
  );
}
