import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import Image from 'next/image';

import { Button, ButtonLink } from '@/components/primitives/button';
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { trackClick } from '@/lib/analytics';

import { speakersAndJury } from './rtss-data';
import { Pill, rtssImage } from './rtss-ui';

const groups = [
  { label: 'Speakers', category: 'Speaker' },
  { label: 'Jury', category: 'Jury' },
] as const;

export default function RtssSpeakers() {
  return (
    <section
      id="speakers"
      aria-labelledby="speakers-heading"
      className="scroll-mt-24 px-5 py-24 max-sm:py-16 sm:px-8 lg:px-10"
    >
      <div className="mb-16 max-w-2xl max-sm:mb-8">
        <Pill>Meet the people</Pill>
        <h2
          id="speakers-heading"
          className="mt-6 text-[80px] leading-[1.08] font-medium tracking-[-0.055em] max-sm:text-[clamp(2.5rem,11vw,3.5rem)]"
        >
          Speakers &amp; Jury
        </h2>
        <p className="mt-6 max-w-md text-xl leading-[1.4] tracking-[-0.035em] text-muted-foreground">
          The founders shaping what’s next. The investors backing bold ideas.
        </p>
      </div>
      <Tabs defaultValue="Speaker" className="w-full max-w-7xl flex-col gap-7">
        <TabsList
          aria-label="Speakers and jury groups"
          className="w-full justify-start gap-3 bg-transparent p-0 group-data-horizontal/tabs:h-auto sm:w-fit"
        >
          {groups.map(({ label, category }) => (
            <TabsTrigger
              key={category}
              value={category}
              className="h-12 cursor-pointer rounded-full border-border bg-foreground/10 px-6 text-base font-semibold transition-colors hover:border-primary sm:min-w-36 sm:flex-none sm:text-lg dark:text-foreground data-active:border-primary data-active:bg-primary data-active:text-primary-foreground dark:data-active:border-primary dark:data-active:bg-primary dark:data-active:text-primary-foreground"
            >
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        {groups.map(({ category }) => (
          <TabsContent key={category} value={category}>
            <div className="grid grid-cols-2 items-start gap-x-3 gap-y-8 motion-safe:animate-fade-in-up sm:gap-x-6 sm:gap-y-12 lg:grid-cols-3 lg:gap-x-16 lg:gap-y-24">
              {speakersAndJury
                .filter((person) => person.category === category)
                .map((person) => (
                  <PersonCard key={person.name} person={person} />
                ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </section>
  );
}

function PersonCard({ person }: { person: (typeof speakersAndJury)[number] }) {
  const portrait = rtssImage(person.image);
  // These WebP portraits are already compressed and can be served directly.
  const unoptimized = person.image.endsWith('.webp');

  return (
    <article className="group">
      <Dialog>
        <DialogTrigger
          aria-label={`About ${person.name}`}
          className="relative block aspect-square w-full cursor-pointer overflow-hidden rounded-2xl bg-card text-left ring-primary hover:ring-1 focus-visible:ring-3 focus-visible:outline-none"
        >
          <Image
            src={portrait}
            unoptimized={unoptimized}
            alt={person.name}
            fill
            sizes="(max-width: 1023px) 45vw, 30vw"
            className="object-cover grayscale transition duration-500 group-hover:scale-105 motion-reduce:transition-none"
          />
        </DialogTrigger>
        <DialogPortal>
          <DialogOverlay className="bg-brand-stratos/80 supports-backdrop-filter:backdrop-blur-none" />
          <DialogPrimitive.Popup className="theme-summit fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-primary/30 bg-background p-7 text-foreground shadow-card outline-none">
            <div className="flex items-center gap-4 pr-8">
              <Image
                src={portrait}
                unoptimized={unoptimized}
                alt=""
                width={52}
                height={52}
                sizes="52px"
                className="size-13 rounded-full object-cover grayscale"
              />
              <div>
                <DialogTitle className="text-2xl tracking-tight">{person.name}</DialogTitle>
                <p className="mt-1 text-xs text-muted-foreground">{person.role}</p>
              </div>
            </div>
            <DialogDescription className="mt-6 text-base leading-relaxed text-foreground">
              {person.bio}
            </DialogDescription>
            <ButtonLink
              href={person.linkedin}
              {...trackClick('speaker_link_clicked', { page: 'rtss', speaker: person.name })}
              target="_blank"
              rel="noopener noreferrer"
              variant="link"
              className="mt-6"
            >
              LinkedIn ↗<span className="sr-only"> (opens in a new tab)</span>
            </ButtonLink>
            <DialogClose
              render={<Button size="icon-sm" shape="pill" className="absolute top-5 right-5" />}
              aria-label="Close biography"
            >
              ×
            </DialogClose>
          </DialogPrimitive.Popup>
        </DialogPortal>
      </Dialog>
      <h3 className="mt-3 text-xl font-medium tracking-[-0.04em] sm:mt-5 sm:text-3xl">
        {person.name}
      </h3>
      <p className="mt-2 text-sm leading-snug text-muted-foreground sm:text-base">{person.role}</p>
    </article>
  );
}
