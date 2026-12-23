import { Photo } from '@/components/site/photo';
import { Section, SectionHeader } from '@/components/ui/section';

import { aboutCopy } from './rtss-data';
import { rtssImage } from './rtss-ui';

/** What the evening is, then the room it happens in. */
export default function RtssAbout() {
  return (
    <Section id="about" className="scroll-mt-16">
      <SectionHeader
        align="split"
        label="About"
        title={
          <>
            Pitch. Learn. <span className="text-muted-foreground">Connect.</span>
          </>
        }
        description={aboutCopy.join(' ')}
      />
      <Photo
        src={rtssImage('rtss-about-hall.jpg')}
        alt="The audience gathered inside Freiheitshalle at START Munich RTSS 2025"
        sizes="(max-width: 1448px) 100vw, 1400px"
        className="mt-12 aspect-4/3 md:mt-16 md:aspect-21/9"
      />
    </Section>
  );
}
