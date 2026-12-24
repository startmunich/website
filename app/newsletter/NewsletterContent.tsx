import Image from 'next/image';
import Link from 'next/link';

import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import { ClassicFooter, ClassicHeader } from './ClassicChrome';
import { avenir } from './fonts';
import { NewsletterForm } from './NewsletterForm';

interface NewsletterContentProps {
  /** Address from an invite link, already in the form when the page opens. */
  invitedEmail: string;
  /** The visitor just clicked the link in the confirmation email. */
  isConfirmed: boolean;
}

/**
 * The newsletter sign-up, in the look the site had before START Munich UI (see `.theme-classic`
 * in globals.css). Pinned dark, like the microsites, and with its own header and footer.
 */
export default function NewsletterContent({ invitedEmail, isConfirmed }: NewsletterContentProps) {
  return (
    <div
      className={cn(
        'dark theme-classic flex min-h-svh flex-col bg-background font-sans font-medium text-foreground',
        avenir.variable,
      )}
    >
      <ClassicHeader />
      <main className="relative flex min-h-[calc(100svh-5rem)] flex-col overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/newsletter/hero.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-r from-background/95 via-background/80 to-background/70" />
          <div className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-b from-transparent via-background/45 to-background" />
        </div>
        <div className="relative mx-auto flex w-full max-w-7xl flex-1 items-center px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex w-full max-w-3xl flex-col gap-4 sm:gap-6">
            {/* eslint-disable-next-line better-tailwindcss/no-restricted-classes -- classic look: Avenir Heavy headline */}
            <h1 className="text-4xl leading-[0.95] font-black tracking-tight uppercase min-[420px]:text-5xl sm:text-6xl lg:text-8xl">
              {isConfirmed ? "You're" : 'TLDR:'}
              <br />
              <span className="text-outline">
                {isConfirmed ? 'on the list' : 'START\u00a0Munich'}
              </span>
            </h1>
            {isConfirmed ? (
              <>
                <p className="max-w-2xl text-lg leading-relaxed text-foreground/90 sm:text-xl">
                  Your subscription is confirmed. The next issue of TLDR: START Munich will land in
                  your inbox.
                </p>
                <Link
                  href="/events"
                  className={cn(
                    buttonVariants(),
                    'mt-2 h-12 self-start px-8 text-base font-bold uppercase',
                  )}
                >
                  &gt; See our events
                </Link>
              </>
            ) : (
              <>
                <p className="max-w-2xl text-lg leading-relaxed text-foreground/90 sm:text-xl">
                  A short monthly email from Munich&apos;s student startup community. Three minutes
                  to read: events you can join, founder stories and opportunities.
                </p>
                <NewsletterForm invitedEmail={invitedEmail} />
              </>
            )}
          </div>
        </div>
      </main>
      <ClassicFooter />
    </div>
  );
}
