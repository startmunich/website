"use client"

import { PauseIcon, PlayIcon } from "lucide-react"
import * as React from "react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export type FramedVideoProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** The film: one URL (MP4) or several sources, best first. */
  src: string | { src: string; type: string }[]
  /** Still shown before playback and whenever motion is reduced. */
  poster: string
  /** What the film shows, for screen readers. */
  label: string
  /** Start playing (muted, looping) when the visitor allows motion. */
  autoPlay?: boolean
  /** Accessible names of the control. */
  playLabel?: string
  pauseLabel?: string
  /** Extra attributes for the `<video>`, e.g. `preload`, `data-*`. */
  videoProps?: Omit<React.ComponentProps<"video">, "src" | "poster">
}

/**
 * A muted, looping film framed like a START photo (hairline, rounded, 16:9 by
 * default), with a round play/pause control bottom right. It only starts on
 * its own when the visitor has not asked for reduced motion, and it always has
 * the control: no loop over five seconds without a way to stop it.
 *
 * Use it for a hero or showcase film without sound. Not for talks or videos
 * with sound: embed a player with controls and captions.
 */
function FramedVideo({
  src,
  poster,
  label,
  autoPlay = true,
  playLabel = "Play video",
  pauseLabel = "Pause video",
  videoProps,
  className,
  ...props
}: FramedVideoProps) {
  const ref = React.useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = React.useState(false)

  React.useEffect(() => {
    const video = ref.current
    if (!video || !autoPlay) return
    const query = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => {
      if (query.matches) {
        video.pause()
        return
      }
      video.play().catch(() => setPlaying(false))
    }
    sync()
    query.addEventListener("change", sync)
    return () => query.removeEventListener("change", sync)
  }, [autoPlay])

  const toggle = () => {
    const video = ref.current
    if (!video) return
    if (video.paused) void video.play().catch(() => setPlaying(false))
    else video.pause()
  }

  const sources = typeof src === "string" ? [{ src, type: "video/mp4" }] : src

  return (
    <div
      data-slot="framed-video"
      className={cn(
        "bg-muted shadow-border relative aspect-video overflow-hidden rounded-lg",
        className
      )}
      {...props}
    >
      <video
        ref={ref}
        muted
        loop
        playsInline
        preload="metadata"
        {...videoProps}
        poster={poster}
        aria-label={label}
        onPlay={(event) => {
          setPlaying(true)
          videoProps?.onPlay?.(event)
        }}
        onPause={(event) => {
          setPlaying(false)
          videoProps?.onPause?.(event)
        }}
        className={cn("size-full object-cover", videoProps?.className)}
      >
        {sources.map((source) => (
          <source key={source.src} src={source.src} type={source.type} />
        ))}
      </video>
      <Button
        variant="contrast"
        size="icon"
        onClick={toggle}
        aria-label={playing ? pauseLabel : playLabel}
        className="absolute right-3 bottom-3 rounded-full"
      >
        {playing ? (
          <PauseIcon aria-hidden="true" />
        ) : (
          <PlayIcon aria-hidden="true" />
        )}
      </Button>
    </div>
  )
}

export { FramedVideo }
