'use client';

import { PauseIcon, PlayIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/**
 * A muted, looping film framed like any START photo (microsite heroes). It only
 * plays on its own when the visitor allows motion, and it always has a pause
 * control (start-brand: no loop over five seconds without one).
 */
export function FramedVideo({
  src,
  poster,
  label,
  className,
}: {
  src: string;
  poster: string;
  /** What the film shows, for screen readers. */
  label: string;
  /** Box classes, e.g. the aspect ratio (default 16:9). */
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    video.play().then(
      () => setPlaying(true),
      () => setPlaying(false),
    );
  }, []);

  function toggle() {
    const video = ref.current;
    if (!video) return;
    if (video.paused) {
      void video.play().then(() => setPlaying(true));
    } else {
      video.pause();
      setPlaying(false);
    }
  }

  return (
    <div
      className={cn(
        'relative aspect-video overflow-hidden rounded-lg bg-muted shadow-border',
        className,
      )}
    >
      <video
        ref={ref}
        muted
        loop
        playsInline
        preload="metadata"
        poster={poster}
        aria-label={label}
        className="size-full object-cover"
      >
        <source src={src} type="video/mp4" />
      </video>
      <Button
        variant="contrast"
        size="icon"
        onClick={toggle}
        aria-label={playing ? 'Pause video' : 'Play video'}
        className="absolute right-3 bottom-3 rounded-full"
      >
        {playing ? <PauseIcon aria-hidden="true" /> : <PlayIcon aria-hidden="true" />}
      </Button>
    </div>
  );
}
