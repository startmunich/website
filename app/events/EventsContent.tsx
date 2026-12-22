import { LockIcon } from 'lucide-react';

import { CtaBand } from '@/components/blocks/cta-band';
import { HeroCentered } from '@/components/blocks/hero-centered';
import { EmbedHeightReporter } from '@/components/site/embed-height-reporter';
import { MarkField } from '@/components/site/mark-field';
import { Photo } from '@/components/site/photo';
import { SocialLinks } from '@/components/site/social-links';
import { TextLink } from '@/components/site/text-link';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import { Section, SectionHeader } from '@/components/ui/section';
import { Stat, StatGroup } from '@/components/ui/stat';
import type { CalendarMarker, YearlyStats } from '@/lib/eventCalendar';
import type { StartEvent } from '@/lib/eventTypes';
import { siteLinks } from '@/lib/site';

import { EventTimeline } from './EventTimeline';
import { FlagshipEvents } from './FlagshipEvents';
import PastEventsList from './PastEventsList';
import UpcomingEventsList from './UpcomingEventsList';

export interface EventsContentProps {
  /** One marker per dated event, positioned by its real start date. */
  markers: CalendarMarker[];
  upcomingEvents: StartEvent[];
  pastEvents: StartEvent[];
  stats: YearlyStats;
}

/**
 * `/events` (start-brand "index page" recipe): hero-centered over a field of START marks with this
 * year's numbers, upcoming events, the flagship formats, the year at a glance, the members-only
 * note, the archive and a partner CTA. A Server Component; only the two grids' "show more"
 * controls run in the browser.
 */
export default function EventsContent({
  markers,
  upcomingEvents,
  pastEvents,
  stats,
}: EventsContentProps) {
  return (
    <>
      <EmbedHeightReporter />

      <HeroCentered
        title="Events"
        description="Pitch nights, founder talks, hackathons and workshops, run by students for anyone in Munich who wants to start something."
        background={<MarkField className="max-sm:hidden" />}
      >
        <StatGroup columns={2} className="mx-auto max-w-xl grid-cols-2">
          <Stat
            size="lg"
            label="Hackathons yearly"
            value={<span data-testid="hackathon-count">{stats.hackathons}</span>}
            unit="+"
          />
          <Stat
            size="lg"
            label="Public events yearly"
            value={<span data-testid="event-count">{stats.events}</span>}
            unit="+"
          />
        </StatGroup>
      </HeroCentered>

      <Section id="upcoming" divider>
        <div className="flex flex-col gap-12">
          <SectionHeader
            title="Upcoming events"
            description="Register on each event's page to save your spot. New dates go out on LinkedIn and Instagram first."
            action={<SocialLinks />}
            align="split"
          />
          <UpcomingEventsList events={upcomingEvents} />
        </div>
      </Section>

      <Section id="flagships" divider>
        <div className="flex flex-col gap-12">
          <SectionHeader
            title="Flagship events"
            description="Our largest formats, each with its own page."
            align="split"
          />
          <FlagshipEvents />
        </div>
      </Section>

      <Section id="calendar" divider>
        <div className="flex flex-col gap-12">
          <SectionHeader
            title="This year in events"
            description="Every event on our calendar, placed on the day it happens."
            align="split"
          />
          {markers.length > 0 ? (
            <EventTimeline markers={markers} />
          ) : (
            <Empty data-testid="events-calendar-empty" className="border py-16">
              <EmptyHeader>
                <EmptyTitle>The calendar is being updated</EmptyTitle>
                <EmptyDescription>
                  This year&apos;s dates will appear here, so check back soon.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}
        </div>
      </Section>

      <Section id="members-only" divider>
        <div className="grid-page items-center gap-y-10">
          <div className="col-span-full lg:col-span-5">
            <SectionHeader
              label={
                <>
                  <LockIcon aria-hidden="true" />
                  Members only
                </>
              }
              title="Hungry for more?"
              description="Members also get events that never make it to this page: private dinners with founders, closed-door workshops with industry experts, peer feedback sessions and small networking evenings."
              action={<TextLink href="/member-journey">Member journey</TextLink>}
            />
          </div>
          <Photo
            src="/memberJourney/memberworkshop/1-opt.jpg"
            alt="START Munich members at a members-only workshop"
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="col-span-full aspect-16/10 lg:col-span-6 lg:col-start-7"
          />
        </div>
      </Section>

      <Section id="past" divider>
        <div className="flex flex-col gap-12">
          <SectionHeader
            title="Past events"
            description="A look back at what we have hosted."
            align="split"
          />
          <PastEventsList events={pastEvents} />
        </div>
      </Section>

      <CtaBand
        title="Host an event with START"
        description="Partners run workshops, sponsor events and meet Munich's student founders with us."
        actions={[
          { label: 'Become a partner', href: siteLinks.deals, external: true },
          { label: 'Our partners', href: '/partners' },
        ]}
      />
    </>
  );
}
