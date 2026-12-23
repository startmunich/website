import { LogoFlare } from '@/components/flare';
import { Section, SectionHeader } from '@/components/ui/section';
import {
  START_CHAPTER_COUNT,
  START_COUNTRY_COUNT,
  START_NETWORK_MEMBERS,
} from '@/lib/startNetwork';

import { ChapterList } from './ChapterList';

const members = START_NETWORK_MEMBERS.toLocaleString('en');

/** "Part of the START Network": the chapter list beside the WebGPU logo flare. */
export function NetworkSection() {
  return (
    <Section id="network" divider>
      <div className="flex flex-col gap-12 md:gap-16">
        <SectionHeader
          label="START Network"
          title={
            <>
              One of {START_CHAPTER_COUNT} chapters{' '}
              <span className="text-muted-foreground">across {START_COUNTRY_COUNT} countries</span>
            </>
          }
          description={`START Munich is part of the START Network: ${members}+ members in ${START_CHAPTER_COUNT} cities who share insights, ideas and events across cultures.`}
          align="split"
        />
        <div className="grid-page gap-y-8">
          <div className="col-span-full lg:col-span-7">
            <ChapterList />
          </div>
          {/* WebGPU logo flare. Two independent breakpoints: the panel's SHAPE
              switches at `lg` (1:1 square up to it, then at least 600px tall and
              exactly as tall as the chapter list beside it), while the
              MARK switches earlier, at `sm` (round icon on phones, wordmark from
              tablet width up). Mirrored by WORDMARK_QUERY in
              components/flare/renderer.ts and pinned by tests/e2e/flare.spec.ts. */}
          <div className="col-span-full lg:col-span-5">
            <div
              data-flare-panel
              // Follows the theme: the renderer reads --background/--primary/--foreground
              // and re-reads them when the theme class changes.
              className="relative aspect-square overflow-hidden rounded-xl shadow-border lg:aspect-auto lg:h-full lg:min-h-150"
            >
              <LogoFlare />
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
