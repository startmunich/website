import { MicrositeFooter } from '@/components/blocks/microsite-footer';
import { MicrositeHeader } from '@/components/blocks/microsite-header';
import {
  micrositeFooterColumns,
  MicrositeFooterLogo,
  MicrositeHomeLogo,
  MicrositeLegal,
  micrositeSections,
} from '@/components/site/microsite';
import { ThemeScope } from '@/components/ui/theme-scope';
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
 * (`ThemeScope theme="summit"` re-maps the tokens, its dialogs included, and
 * keeps it dark whatever the visitor picked). A Server Component: the tabs, dialogs and accordion are the only
 * client islands. Static content lives in `rtss-data.ts`.
 */
export default function RtssContent() {
  return (
    <ThemeScope theme="summit" className="min-h-svh overflow-x-clip">
      <MicrositeHeader
        logo={<MicrositeHomeLogo />}
        name={rtssConfig.title}
        shortName="RTSS"
        links={micrositeSections(navItems, 'header', 'rtss')}
        skipTo="#about"
        action={<TicketsLink location="header" variant="contrast" size="default" />}
      />
      <main id="main">
        <RtssHero />
        <RtssAbout />
        <RtssSpeakers />
        <RtssSchedule />
        <RtssGallery />
        <RtssPartners />
        <RtssFaq />
        <RtssTickets />
      </main>
      <MicrositeFooter
        logo={<MicrositeFooterLogo />}
        name={rtssConfig.title}
        description="START Munich’s deep tech pitching competition, on the road to START Summit in St. Gallen."
        columns={micrositeFooterColumns(navItems, 'rtss')}
        legal={
          <MicrositeLegal name={rtssConfig.title}>
            <a
              href={rtssConfig.directionsUrl}
              {...trackClick('directions_clicked', { page: 'rtss' })}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-sm hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              {rtssConfig.venue} ↗<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </MicrositeLegal>
        }
      />
    </ThemeScope>
  );
}
