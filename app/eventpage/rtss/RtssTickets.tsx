import { Section } from '@/components/ui/section';

import { rtssConfig } from './rtss-data';
import { TicketsLink } from './rtss-ui';

/** The closing call: the next edition's year as the page's one pixel numeral, then tickets. */
export default function RtssTickets() {
  return (
    <Section id="tickets" divider aria-labelledby="tickets-heading" className="scroll-mt-16">
      <div className="flex flex-col items-center gap-6 text-center">
        <p
          aria-hidden="true"
          className="font-pixel text-display-48 text-foreground tabular-nums md:text-display-72"
        >
          {rtssConfig.year}
        </p>
        <h2 id="tickets-heading" className="text-display-32 text-foreground md:text-display-48">
          See you next winter
        </h2>
        <p className="max-w-[48ch] text-copy-18 text-muted-foreground">{rtssConfig.nextEdition}.</p>
        <div className="mt-2 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          <TicketsLink location="finale" />
        </div>
      </div>
    </Section>
  );
}
