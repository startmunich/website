import Image, { type ImageProps } from 'next/image';

import { isRemoteImage } from '@/lib/images';
import { cn } from '@/lib/utils';

type PhotoProps = Omit<ImageProps, 'fill' | 'className'> & {
  /** Box classes: the aspect ratio (`aspect-[4/3]`) or height, plus layout. */
  className?: string;
  /** Classes for the `<img>` itself, e.g. `object-top`. */
  imageClassName?: string;
  /** Hairline frame with a surface radius (default). Off for full-bleed photos. */
  framed?: boolean;
};

/**
 * START photography, treated the same everywhere: real photos of members and
 * events, full colour, filling a fixed box (no layout shift), in a hairline
 * frame on the page. No overlays, blobs or glows; pass `framed={false}` for a
 * full-bleed photo.
 */
export function Photo({
  src,
  alt,
  sizes,
  className,
  imageClassName,
  framed = true,
  ...props
}: PhotoProps) {
  const remote = typeof src === 'string' && isRemoteImage(src);
  return (
    <div
      className={cn(
        'relative overflow-hidden bg-surface-subtle',
        framed && 'rounded-lg shadow-border',
        className,
      )}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        unoptimized={remote}
        className={cn('object-cover', imageClassName)}
        {...props}
      />
    </div>
  );
}
