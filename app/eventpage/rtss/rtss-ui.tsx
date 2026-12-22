import { TicketIcon } from 'lucide-react';

import { buttonVariants } from '@/components/ui/button';
import { trackClick } from '@/lib/analytics';
import { cn } from '@/lib/utils';

import { rtssConfig } from './rtss-data';

/** Resolves a file in `public/eventpage/rtss`. */
export const rtssImage = (name: string) => `/eventpage/rtss/${name}`;

/**
 * The attendee ticket link (Luma). Pink (`default`) where it is the view's one
 * action; the sticky top bar uses `contrast` so it never competes with it.
 */
export function TicketsLink({
  location,
  variant = 'default',
  size = 'xl',
  className,
}: {
  location: 'header' | 'hero' | 'schedule' | 'finale';
  variant?: 'default' | 'contrast';
  size?: 'default' | 'lg' | 'xl';
  className?: string;
}) {
  return (
    <a
      href={rtssConfig.ticketUrl}
      {...trackClick('ticket_cta_clicked', { page: 'rtss', location })}
      className={cn(buttonVariants({ variant, size }), 'rounded-full', className)}
    >
      <TicketIcon data-icon="inline-start" aria-hidden="true" />
      Tickets
    </a>
  );
}
