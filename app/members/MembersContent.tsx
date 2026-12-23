import { ChevronRightIcon } from 'lucide-react';
import Link from 'next/link';

import { CtaBand } from '@/components/blocks/cta-band';
import { HeroCentered } from '@/components/blocks/hero-centered';
import { StatsRow } from '@/components/blocks/stats-row';
import { EmbedHeightReporter } from '@/components/site/embed-height-reporter';
import { joinAction } from '@/components/site/join-action';
import { Photo } from '@/components/site/photo';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import { Note } from '@/components/ui/note';
import { Section, SectionHeader } from '@/components/ui/section';
import { getBoards, getMemberBatches } from '@/lib/members';

import { BoardsSection } from './BoardsSection';

const breakdowns = [
  {
    title: 'Gender',
    rows: [
      { label: 'Male', value: 59 },
      { label: 'Female', value: 41 },
    ],
  },
  {
    title: 'Top study fields',
    rows: [
      { label: 'Computer Science', value: 40 },
      { label: 'Business Administration', value: 30 },
      { label: 'Engineering', value: 16 },
      { label: 'Others', value: 14 },
    ],
  },
  {
    title: 'Top universities',
    rows: [
      { label: 'TUM', value: 65 },
      { label: 'LMU', value: 20 },
      { label: 'HM', value: 7 },
      { label: 'Others', value: 8 },
    ],
  },
];

/**
 * Boards and batches come straight from the members platform (`lib/members.ts`): a new board, a
 * newly onboarded batch or a freshly uploaded portrait shows up here without touching this file.
 */
export default async function MembersContent() {
  const [boards, batches] = await Promise.all([getBoards(), getMemberBatches()]);
  // When the platform can't be read, say so: an empty section would read as "no boards".
  const membersUnavailable = batches.some((batch) => !batch.membersAvailable);

  return (
    <>
      <EmbedHeightReporter />

      <HeroCentered
        title="START Munich members"
        description="The students building Munich's next companies: 70+ active members and 600+ alumni from TUM, LMU, HM and other universities."
        guides
        // Light guide lines only: hide the block's corner crosses (hero-centered has no prop for it yet).
        className="[&_[data-slot=grid-guides]>span]:hidden"
      />

      <Section id="community" divider>
        <div className="flex flex-col gap-12">
          <SectionHeader
            title="Who our members are"
            description="A snapshot of the active community by gender, field of study and university."
            align="split"
          />
          <StatsRow
            items={[
              { value: '70+', label: 'Active members', description: 'Across five departments.' },
              {
                value: '600+',
                label: 'Alumni',
                description: 'Since START Munich was founded in 2003.',
              },
              {
                value: String(batches.length),
                label: 'Batches',
                description: 'Every intake since winter 2021.',
              },
            ]}
          />
          <div className="grid-ruled grid-cols-1 md:grid-cols-3">
            {breakdowns.map((group) => (
              <div key={group.title} className="flex flex-col gap-5 p-6 md:p-8">
                <h3 className="text-label-16 font-medium text-foreground">{group.title}</h3>
                <dl className="flex flex-col gap-4">
                  {group.rows.map((row) => (
                    // A `<dl>` may only hold `dt`/`dd` groups in one `div`, so the bar sits inside
                    // the `dd` and is pinned under the row (pb-3 = the old gap-2 plus the h-1 bar).
                    <div
                      key={row.label}
                      className="relative flex items-baseline justify-between gap-4 pb-3"
                    >
                      <dt className="min-w-0 text-copy-14 text-muted-foreground">{row.label}</dt>
                      <dd className="text-label-14-mono text-foreground tabular-nums">
                        {row.value}%
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 bottom-0 h-1 rounded-full bg-muted"
                        >
                          <span
                            className="block h-full rounded-full bg-foreground"
                            // Runtime width: the share this row represents.
                            style={{ width: `${row.value}%` }}
                          />
                        </span>
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section id="boards" divider>
        <div className="flex flex-col gap-12">
          <SectionHeader
            title="The boards"
            description="Every board since 2021, with its executive and department board."
            align="split"
          />
          {boards && boards.length > 0 ? (
            <BoardsSection boards={boards} />
          ) : (
            <Empty className="border" data-testid={boards ? 'boards-empty' : 'boards-unavailable'}>
              <EmptyHeader>
                <EmptyTitle>
                  {boards ? 'No boards published yet' : 'The boards are unavailable right now'}
                </EmptyTitle>
                <EmptyDescription>
                  {boards
                    ? 'Boards appear here once they are entered on the members platform.'
                    : "We couldn't load them from the members platform. Try again in a few minutes."}
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}
        </div>
      </Section>

      {batches.length > 0 && (
        <Section id="batches" divider>
          <div className="flex flex-col gap-12">
            <SectionHeader
              title="Our batches"
              description="Each semester, a new batch joins through START Sprint. Open one to meet its members."
              align="split"
            />
            {membersUnavailable && (
              <Note data-testid="batch-members-unavailable">
                Member lists are unavailable right now. Try again in a few minutes.
              </Note>
            )}
            <ul className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-3">
              {batches.map((batch) => (
                <li key={batch.slug}>
                  <Link
                    href={`/members/${batch.slug}`}
                    prefetch={false}
                    className="group flex flex-col gap-4 rounded-lg focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                  >
                    <Photo
                      src={batch.groupImageUrl}
                      alt={`${batch.name} batch group photo`}
                      sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                      className="aspect-[3/2]"
                    />
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-label-16 font-medium text-foreground underline-offset-4 group-hover:underline">
                          {batch.name}
                        </span>
                        {batch.members.length > 0 && (
                          <span className="text-label-14 text-muted-foreground">
                            {batch.members.length} members
                          </span>
                        )}
                      </div>
                      <ChevronRightIcon
                        aria-hidden="true"
                        className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground motion-reduce:transition-none"
                      />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Section>
      )}

      <CtaBand
        className="border-t"
        title="Join the next batch"
        description="Apply in April or October and start with START Sprint."
        actions={[joinAction(), { label: 'Member journey', href: '/member-journey' }]}
      />
    </>
  );
}
