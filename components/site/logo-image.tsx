'use client';

import Image from 'next/image';
import * as React from 'react';

import { isRemoteImage } from '@/lib/images';
import { cn } from '@/lib/utils';

/**
 * Monochrome treatment for third-party raster logos (start-brand: logos are
 * monochrome and muted until hovered). Greyscale, then blended into the page:
 * `multiply` drops a white plate in light mode; in dark mode the logo is
 * inverted and `screen` drops the (now black) plate on Stratos.
 */
export const monoLogoClass =
  'grayscale contrast-125 mix-blend-multiply dark:mix-blend-screen dark:invert';

/** For white-on-transparent marks (Sanity `logoNoBackground`): dark in light mode, white in dark. */
export const whiteLogoClass = 'grayscale invert dark:invert-0';

type LogoImageProps = Omit<React.ComponentProps<'img'>, 'src' | 'alt'> & {
  src?: string | null;
  /** Company name: the alt text, and what renders if the image is missing or fails. */
  name: string;
  /** Overrides the alt text when it should read differently to the fallback name. */
  alt?: string;
  /**
   * Pass `sizes` to render a `next/image` that fills the box given by
   * `className` (object-contain, so nothing distorts). Without it, a plain <img>
   * sized by its height, for logos whose box width should follow the logo.
   */
  sizes?: string;
  /**
   * `true` (default): monochrome, blended into the page. `'white'`: the file is
   * a white mark on transparent. `false`: shown in colour on purpose.
   */
  mono?: boolean | 'white';
  fallbackClassName?: string;
};

/**
 * A company or partner logo with a graceful fallback: if the file is missing or
 * 404s, the company name is shown instead.
 */
export function LogoImage({
  src,
  name,
  alt,
  sizes,
  mono = true,
  className,
  fallbackClassName,
  onError,
  ...props
}: LogoImageProps) {
  const [failed, setFailed] = React.useState(false);

  if (!src || failed) {
    return (
      <span
        className={cn('text-center text-label-14 font-medium text-foreground', fallbackClassName)}
      >
        {name}
      </span>
    );
  }

  if (sizes) {
    return (
      <span className={cn('relative block', className)}>
        <Image
          src={src}
          alt={alt ?? name}
          fill
          sizes={sizes}
          unoptimized={isRemoteImage(src)}
          className={cn(
            'object-contain',
            mono === 'white' ? whiteLogoClass : mono && monoLogoClass,
          )}
          onError={() => setFailed(true)}
        />
      </span>
    );
  }

  return (
    // Arbitrary aspect ratios: next/image would need fixed dimensions and distort them.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt ?? name}
      loading="lazy"
      className={cn(
        'object-contain',
        mono === 'white' ? whiteLogoClass : mono && monoLogoClass,
        className,
      )}
      onError={(e) => {
        setFailed(true);
        onError?.(e);
      }}
      {...props}
    />
  );
}
