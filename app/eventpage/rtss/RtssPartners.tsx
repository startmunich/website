import Image from 'next/image';

import { Section, SectionHeader } from '@/components/ui/section';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { trackClick } from '@/lib/analytics';
import { spanRest } from '@/lib/grid';
import { cn } from '@/lib/utils';

import { rtssImage } from './rtss-ui';

const PARTNER_COLUMNS = { base: 2, md: 3, lg: 4 } as const;

const partners = {
  'TUM CSO': { url: 'https://www.tumcso.com', image: 'tum-cso.webp' },
  'Harvard Business School': {
    url: 'https://www.hbs.edu/',
    image: 'harvard-business-school.webp',
  },
  'TYTAN Technologies': {
    url: 'https://www.tytan-technologies.com/',
    image: 'tytan-supplied.webp',
  },
  'SE3 Labs': { url: 'https://se3.ai', image: 'se3-labs.webp' },
  'UVC Partners': {
    url: 'https://www.uvcpartners.com/',
    image: 'uvc-partners.webp',
  },
  'Climate Founders': {
    url: 'https://www.climatefounders.com/',
    image: 'climate-founders.webp',
  },
  remberg: {
    url: 'https://remberg.com/',
    image: 'remberg-logo-dark.webp',
  },
  'Media Lab Bayern': {
    url: 'https://www.media-lab.de/de/',
    image: 'media-lab-bayern.webp',
  },
  'Mio Mio': { url: 'https://www.miomio.com', image: 'mio-mio.webp' },
  'Winzergemeinschaft Franken': {
    url: 'https://www.gwf-frankenwein.de',
    image: 'winzergemeinschaft-franken.webp',
  },
  'Drink Early': { url: 'https://drinkearly.com', image: 'drink-early.webp' },
  Lytra: { url: 'https://lytra.ai/de', image: 'lytra.webp' },
  'Bits & Pretzels': {
    url: 'https://www.bitsandpretzels.com/startups',
    image: 'bits-pretzels-wordmark.webp',
  },
  HORYZN: { url: 'https://horyzn.org', image: 'horyzn.webp' },
  roboTUM: { url: 'https://www.robotum.info', image: 'robotum.webp' },
  Hypersonica: { url: 'https://www.hypersonica.com/', image: 'hypersonica.webp' },
  'Gauss Fusion': { url: 'https://gauss-fusion.com/', image: 'gauss-fusion.webp' },
  'Manex.ai': { url: 'https://www.manex.ai/', image: 'manex-ai.webp' },
  Baiosphere: { url: 'https://baiosphere.org/', image: 'baiosphere-wordmark.webp' },
  'Bayerisches Staatsministerium für Wissenschaft und Kunst': {
    url: 'https://www.stmwk.bayern.de/',
    image: 'bayerisches-staatsministerium.webp',
  },
  Hochsprung: { url: 'https://hoch-sprung.de/', image: 'hochsprung.webp' },
  MTZ: { url: 'https://mtz.de/', image: 'mtz.webp' },
  'Munich Startup': { url: 'https://www.munich-startup.de/', image: 'munich-startup.webp' },
  'Techniker Krankenkasse': { url: 'https://www.tk.de/', image: 'techniker-krankenkasse.webp' },
  'Project A': { url: 'https://www.project-a.vc/', image: 'project-a.webp' },
  'Wilbe Capital': { url: 'https://www.wilbe.com/', image: 'wilbe.webp' },
};

const groups = [
  { name: 'Headline', partners: ['TUM CSO'] },
  {
    name: 'Panel',
    partners: ['Bits & Pretzels', 'Hypersonica', 'TYTAN Technologies', 'UVC Partners'],
  },
  {
    name: 'Booth',
    partners: [
      'Gauss Fusion',
      'Harvard Business School',
      'HORYZN',
      'Manex.ai',
      'roboTUM',
      'SE3 Labs',
      'TYTAN Technologies',
    ],
  },
  {
    name: 'Ecosystem',
    partners: [
      'Baiosphere',
      'Bayerisches Staatsministerium für Wissenschaft und Kunst',
      'Hochsprung',
      'Lytra',
      'Media Lab Bayern',
      'MTZ',
      'Munich Startup',
      'remberg',
      'Techniker Krankenkasse',
    ],
  },
  {
    name: 'Jury',
    partners: ['Climate Founders', 'Project A', 'UVC Partners', 'Wilbe Capital', 'TUM CSO'],
  },
  { name: 'Drink', partners: ['Drink Early', 'Mio Mio', 'Winzergemeinschaft Franken'] },
] as const;

/**
 * This edition's partners by role, as a ruled logo grid per tab. The marks are
 * white on transparent, made for the dark sub-brand background.
 */
export default function RtssPartners() {
  return (
    <Section id="partners" divider aria-labelledby="partners-heading" className="scroll-mt-16">
      <SectionHeader
        title={<span id="partners-heading">Partners</span>}
        description="The companies, investors and institutions that make this edition happen."
      />
      <Tabs defaultValue="Headline" className="mt-12 gap-8">
        <TabsList
          aria-label="Partner groups"
          variant="line"
          className="h-auto w-full flex-wrap justify-start gap-x-6 gap-y-1 border-b p-0 group-data-horizontal/tabs:h-auto"
        >
          {groups.map((group) => (
            <TabsTrigger key={group.name} value={group.name} className="h-10 flex-none px-0">
              {group.name}
            </TabsTrigger>
          ))}
        </TabsList>
        {groups.map((group) => (
          <TabsContent key={group.name} value={group.name}>
            <ul className="grid grid-cols-2 border-t border-l md:grid-cols-3 lg:grid-cols-4">
              {group.partners.map((name, index) => {
                const partner = partners[name];
                return (
                  <li
                    key={name}
                    // The last mark spans what is left of its row.
                    className={cn(
                      'border-r border-b',
                      spanRest(index, group.partners.length, PARTNER_COLUMNS),
                    )}
                  >
                    <a
                      href={partner.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      {...trackClick('partner_link_clicked', { page: 'rtss', partner: name })}
                      className="group flex aspect-3/2 flex-col items-center justify-center gap-4 p-4 transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none focus-visible:ring-inset sm:p-6"
                    >
                      {/* Pre-sized 600×240 WebP marks, served as they are. */}
                      <Image
                        src={rtssImage(`partner-marks/${partner.image}`)}
                        alt=""
                        width={600}
                        height={240}
                        unoptimized
                        className="h-auto w-full max-w-48 opacity-80 transition-opacity group-hover:opacity-100"
                      />
                      <span className="text-center text-label-13 text-muted-foreground">
                        {name}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </TabsContent>
        ))}
      </Tabs>
    </Section>
  );
}
