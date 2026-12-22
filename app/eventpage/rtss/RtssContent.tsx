import { RtssMotionProvider } from './rtss-motion-provider';
import RtssAbout from './RtssAbout';
import RtssFaq from './RtssFaq';
import RtssFooter from './RtssFooter';
import RtssGallery from './RtssGallery';
import RtssHero from './RtssHero';
import RtssPartners from './RtssPartners';
import RtssSchedule from './RtssSchedule';
import RtssSpeakers from './RtssSpeakers';
import RtssTickets from './RtssTickets';

/**
 * Road to START Summit microsite.
 *
 * A Server Component: the scroll-driven sections are client islands
 * (`RtssHero`, `RtssSpeakers`, `RtssAbout`, `RtssFaq`), while the
 * schedule, the footer and the gallery markup stay on the server. The only
 * thing that needed to be a client boundary was the shared `MotionConfig`,
 * which now lives on its own in `rtss-motion-provider.tsx`.
 *
 * Static content lives in `rtss-data.ts`.
 */
export default function RtssContent() {
  return (
    // `.theme-summit` (START Summit sub-brand) re-maps the semantic tokens;
    // `overflow-x-clip` contains the full-bleed photo strip.
    <div className="theme-summit overflow-x-clip bg-background">
      <RtssMotionProvider>
        <a
          href="#about"
          className="fixed top-[-80px] left-5 z-100 bg-scrim-foreground px-4 py-4 text-brand-stratos focus:top-2.5"
        >
          Skip to content
        </a>

        <RtssHero />

        <div className="bg-[linear-gradient(to_bottom,var(--brand-stratos),var(--background)),linear-gradient(to_bottom,var(--background),var(--brand-stratos))] bg-[length:100%_180px] bg-[position:center_top,center_bottom] bg-no-repeat max-sm:bg-[length:100%_100px]">
          <RtssAbout />
          <RtssSpeakers />
          <RtssSchedule />
          <RtssGallery />
          <RtssPartners />
          <RtssFaq />
          <RtssTickets />
        </div>
        <RtssFooter />
      </RtssMotionProvider>
    </div>
  );
}
