import { ArrowUpRightIcon, XIcon } from 'lucide-react';
import Image from 'next/image';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Section, SectionHeader } from '@/components/ui/section';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { trackClick } from '@/lib/analytics';

import { speakersAndJury } from './rtss-data';
import { rtssImage } from './rtss-ui';

const groups = [
  { label: 'Speakers', category: 'Speaker' },
  { label: 'Jury', category: 'Jury' },
] as const;

export default function RtssSpeakers() {
  return (
    <Section id="speakers" divider aria-labelledby="speakers-heading" className="scroll-mt-16">
      <SectionHeader
        label="Meet the people"
        title={<span id="speakers-heading">Speakers &amp; jury</span>}
        description="The founders shaping what’s next, and the investors backing bold ideas."
      />
      <Tabs defaultValue="Speaker" className="mt-12 gap-8">
        <TabsList aria-label="Speakers and jury groups">
          {groups.map(({ label, category }) => (
            <TabsTrigger key={category} value={category} className="px-3">
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        {groups.map(({ category }) => (
          <TabsContent key={category} value={category}>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-5">
              {speakersAndJury
                .filter((person) => person.category === category)
                .map((person) => (
                  <li key={person.name}>
                    <PersonCard person={person} />
                  </li>
                ))}
            </ul>
          </TabsContent>
        ))}
      </Tabs>
    </Section>
  );
}

function PersonCard({ person }: { person: (typeof speakersAndJury)[number] }) {
  const portrait = rtssImage(person.image);
  // These WebP portraits are already compressed and can be served directly.
  const unoptimized = person.image.endsWith('.webp');

  return (
    <div className="flex flex-col gap-3">
      <Dialog>
        <DialogTrigger
          aria-label={`About ${person.name}`}
          className="relative block aspect-square w-full cursor-pointer overflow-hidden rounded-lg bg-muted shadow-border transition hover:opacity-90 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <Image
            src={portrait}
            unoptimized={unoptimized}
            alt={person.name}
            fill
            sizes="(max-width: 767px) 45vw, (max-width: 1023px) 30vw, 260px"
            className="object-cover grayscale"
          />
        </DialogTrigger>
        {/* The popup is portalled out of the page, so it re-applies the theme. */}
        <DialogContent showCloseButton={false} className="theme-summit gap-6 p-6 sm:max-w-md">
          <div className="flex items-center gap-4 pr-10">
            <Image
              src={portrait}
              unoptimized={unoptimized}
              alt=""
              width={52}
              height={52}
              sizes="52px"
              className="size-13 shrink-0 rounded-full object-cover grayscale"
            />
            <div className="flex flex-col gap-1">
              <DialogTitle className="text-heading-20 text-foreground">{person.name}</DialogTitle>
              <p className="text-copy-13 text-muted-foreground">{person.role}</p>
            </div>
          </div>
          <DialogDescription className="text-copy-16 text-foreground">
            {person.bio}
          </DialogDescription>
          <a
            href={person.linkedin}
            {...trackClick('speaker_link_clicked', { page: 'rtss', speaker: person.name })}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 self-start rounded-sm text-label-14 font-medium text-link underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            LinkedIn
            <ArrowUpRightIcon aria-hidden="true" className="size-3.5" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <DialogClose
            render={<Button variant="ghost" size="icon-sm" className="absolute top-4 right-4" />}
            aria-label="Close biography"
          >
            <XIcon aria-hidden="true" />
          </DialogClose>
        </DialogContent>
      </Dialog>
      <div className="flex flex-col gap-1">
        <h3 className="text-label-16 font-medium text-foreground">{person.name}</h3>
        <p className="text-copy-14 text-muted-foreground">{person.role}</p>
      </div>
    </div>
  );
}
