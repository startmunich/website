import { Section, SectionHeader } from '@/components/ui/section';

import { schedule } from './rtss-data';
import { TicketsLink } from './rtss-ui';

/**
 * The running order. The programme lists start times only: end times change
 * with every pitch, so showing them would be a promise we cannot keep.
 */
export default function RtssSchedule() {
  return (
    <Section id="schedule" divider className="scroll-mt-16">
      <div className="grid-page gap-y-12">
        <div className="col-span-full flex flex-col gap-8 self-start lg:sticky lg:top-28 lg:col-span-4">
          <SectionHeader
            label="Schedule"
            title="The evening"
            description="Live pitches, bold ideas and real connections. Join us from 17:00."
          />
          <div className="flex flex-col items-start gap-4">
            <TicketsLink location="schedule" />
            <p id="registration" className="scroll-mt-24 text-copy-14 text-muted-foreground">
              Get your ticket and join us for an evening of deep tech pitches and connections.
            </p>
          </div>
        </div>

        <ol className="col-span-full border-t lg:col-span-7 lg:col-start-6">
          {schedule.map((session) => (
            <li
              key={`${session.start}-${session.title}`}
              className="grid grid-cols-[5rem_1fr] gap-x-6 border-b py-6 md:grid-cols-[8rem_1fr] md:py-8"
            >
              <time className="pt-0.5 text-label-16 font-medium text-foreground tabular-nums md:text-label-18">
                {session.start}
              </time>
              <div className="flex flex-col gap-1">
                <h3 className="text-display-20 text-foreground md:text-display-24">
                  {session.title}
                </h3>
                <p className="text-copy-16 text-muted-foreground">{session.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
