import { ArrowUpRightIcon } from 'lucide-react';

import { buttonVariants } from '@/components/ui/button';
import { Section } from '@/components/ui/section';
import { trackClick } from '@/lib/analytics';
import { cn } from '@/lib/utils';

import { rtssConfig } from './rtss-data';
import { TicketsLink } from './rtss-ui';

/** The closing call: the date as the page's one pixel numeral, then tickets. */
export default function RtssTickets() {
  return (
    <Section id="tickets" divider aria-labelledby="tickets-heading" className="scroll-mt-16">
      <div className="flex flex-col items-center gap-6 text-center">
        <p
          aria-hidden="true"
          className="font-pixel text-display-48 text-foreground tabular-nums md:text-display-72"
        >
          {rtssConfig.dateParts.join('.')}
        </p>
        <h2 id="tickets-heading" className="text-display-32 text-foreground md:text-display-48">
          Get your seat
        </h2>
        <p className="max-w-[48ch] text-copy-18 text-muted-foreground">
          {rtssConfig.longDate} at Freiheitshalle, Munich. Doors open at 17:00.
        </p>
        <div className="mt-2 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          <TicketsLink location="finale" />
          <a
            href={rtssConfig.directionsUrl}
            {...trackClick('directions_clicked', { page: 'rtss' })}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants({ variant: 'outline', size: 'xl' }), 'rounded-full')}
          >
            Directions
            <ArrowUpRightIcon data-icon="inline-end" aria-hidden="true" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </div>
    </Section>
  );
}
