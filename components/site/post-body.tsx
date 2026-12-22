import Image from 'next/image';
import { PortableText, type PortableTextComponents } from 'next-sanity';

import { monoLogoClass } from '@/components/site/logo-image';
import { buttonVariants } from '@/components/ui/button';
import { lastRowSpans, spanRest } from '@/lib/grid';
import type {
  CallToActionBlock,
  CardGridBlock,
  ColumnContent,
  GalleryBlock,
  LinkedInBlock,
  PartnerGridBlock,
  PostBodyBlock,
  PostImage,
  StatsBlock,
  TwoColumnBlock,
  VideoBlock,
} from '@/lib/posts';
import { cn } from '@/lib/utils';

/*
 * Renders a post body. Text runs in the 680px reading column
 * (`--article-width`, copy-18); media and layout blocks break out to the wider
 * article container so a gallery or a partner wall gets room to breathe.
 * Colours come from the surrounding `.theme-*` scope, so the same blocks work
 * in every sub-brand. Type is the START Munich UI scale only.
 */

const READING = 'mx-auto w-full max-w-(--article-width)';
const P = 'text-copy-16 text-foreground md:text-copy-18';
const H2 = 'text-display-32 text-foreground';
const H3 = 'text-heading-20 text-foreground';
const CAPTION = 'text-copy-14 text-muted-foreground';
// Partner logo walls; the last logo spans what is left of its row.
const PARTNER_COLUMNS = { base: 2, sm: 3, lg: 4 } as const;
const PARTNER_COLUMNS_IN_COLUMN = { base: 2, sm: 3 } as const;
// Gallery grids: 2 columns, 3 from md once there are more than two photos.
const GALLERY_COLUMNS = { 2: { base: 2 }, 3: { base: 2, md: 3 } } as const;
const UL =
  'list-disc space-y-2 pl-6 text-copy-16 text-foreground marker:text-muted-foreground md:text-copy-18';
const OL =
  'list-decimal space-y-2 pl-6 text-copy-16 text-foreground marker:text-muted-foreground md:text-copy-18';

/* ------------------------------------------------------------------ media */

function Figure({
  image,
  sizes,
  className,
  imageClassName,
  fill,
}: {
  image: PostImage;
  sizes: string;
  className?: string;
  imageClassName?: string;
  /** Crop into the parent's aspect box instead of keeping the photo's own ratio. */
  fill?: boolean;
}) {
  return (
    <figure className={cn('flex flex-col gap-3', className)}>
      <div
        className={cn(
          'relative overflow-hidden rounded-lg bg-surface-subtle shadow-border',
          fill && 'aspect-4/3',
          imageClassName,
        )}
      >
        <Image
          src={image.url}
          alt={image.alt}
          sizes={sizes}
          unoptimized
          placeholder={image.lqip ? 'blur' : 'empty'}
          blurDataURL={image.lqip}
          {...(fill || !image.width || !image.height
            ? { fill: true, className: 'object-cover' }
            : { width: image.width, height: image.height, className: 'h-auto w-full' })}
        />
      </div>
      {image.caption && <figcaption className={CAPTION}>{image.caption}</figcaption>}
    </figure>
  );
}

const VIDEO_ASPECT: Record<VideoBlock['orientation'], string> = {
  landscape: 'aspect-video',
  portrait: 'aspect-9/16',
  square: 'aspect-square',
};

function Video({ value, inColumn = false }: { value: VideoBlock; inColumn?: boolean }) {
  return (
    <figure
      className={cn(
        'flex flex-col gap-3',
        // A portrait video on its own would fill the whole screen height; keep it phone-sized.
        value.orientation === 'portrait' && 'mx-auto w-full max-w-sm',
        value.orientation === 'portrait' && inColumn && 'md:max-w-none',
      )}
    >
      <div
        className={cn(
          'relative overflow-hidden rounded-lg bg-scrim shadow-border',
          VIDEO_ASPECT[value.orientation],
        )}
      >
        {value.fileUrl ? (
          <video
            controls
            playsInline
            preload="metadata"
            poster={value.posterUrl}
            aria-label={value.title}
            className="absolute inset-0 size-full object-cover"
          >
            <source src={value.fileUrl} />
          </video>
        ) : (
          <iframe
            src={value.embedUrl}
            title={value.title}
            loading="lazy"
            allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
            allowFullScreen
            className="absolute inset-0 size-full"
          />
        )}
      </div>
      {value.caption && <figcaption className={CAPTION}>{value.caption}</figcaption>}
    </figure>
  );
}

function Gallery({ value }: { value: GalleryBlock }) {
  const [lead, ...rest] = value.images;
  const featured = value.layout === 'featured' && rest.length > 0;
  const grid = featured ? rest : value.images;

  return (
    <div className="flex flex-col gap-6">
      {value.heading && <SectionIntro heading={value.heading} />}
      {featured && (
        <Figure
          image={lead}
          sizes="(max-width: 1024px) 100vw, 1024px"
          fill
          imageClassName="aspect-video"
        />
      )}
      <div
        className={cn('grid gap-4', grid.length > 2 ? 'grid-cols-2 md:grid-cols-3' : 'grid-cols-2')}
      >
        {grid.map((image, index) => {
          const columns = GALLERY_COLUMNS[grid.length > 2 ? 3 : 2];
          const span = spanRest(index, grid.length, columns);
          const spans = span ? lastRowSpans(grid.length, columns) : undefined;
          return (
            <Figure
              key={image._key}
              image={image}
              fill
              sizes={span ? '(max-width: 1024px) 100vw, 1024px' : '(max-width: 768px) 50vw, 340px'}
              // A photo that spans its row is cropped wider, not taller.
              className={span}
              imageClassName={
                spans &&
                cn(
                  spans.base > 1 ? 'aspect-video' : 'aspect-4/3',
                  spans.md > 1 ? 'md:aspect-video' : 'md:aspect-4/3',
                )
              }
            />
          );
        })}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- layout */

/** Rich text inside a column: same styles as the body, minus the reading-width cap. */
const columnComponents: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p className={P}>{children}</p>,
    h2: ({ children }) => <h2 className={H2}>{children}</h2>,
    h3: ({ children }) => <h3 className={H3}>{children}</h3>,
    blockquote: ({ children }) => (
      <blockquote className="border-l-2 pl-5 text-display-24 text-foreground">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => <ul className={UL}>{children}</ul>,
    number: ({ children }) => <ol className={OL}>{children}</ol>,
  },
  marks: {
    link: ({ value, children }) => (
      <TextLink href={(value as { href?: string })?.href}>{children}</TextLink>
    ),
  },
  types: {
    postImage: ({ value }) => <Figure image={value} sizes="(max-width: 768px) 100vw, 500px" />,
    videoEmbed: ({ value }) => <Video value={value} inColumn />,
    partnerGrid: ({ value }) => <PartnerGrid value={value} inColumn />,
    cardGrid: ({ value }) => <CardGrid value={value} inColumn />,
    statsRow: ({ value }) => <Stats value={value} />,
  },
};

function TextLink({ href, children }: { href?: string; children: React.ReactNode }) {
  if (!href) return <>{children}</>;
  const external = /^https?:\/\//.test(href);
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className="text-link underline underline-offset-4 hover:decoration-2"
    >
      {children}
    </a>
  );
}

function Column({ content }: { content: ColumnContent }) {
  return (
    <div className="flex flex-col gap-5">
      <PortableText value={content} components={columnComponents} />
    </div>
  );
}

const COLUMN_RATIO: Record<TwoColumnBlock['ratio'], string> = {
  equal: 'md:grid-cols-2',
  narrowLeft: 'md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]',
  narrowRight: 'md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]',
};

function TwoColumn({ value }: { value: TwoColumnBlock }) {
  return (
    <div
      className={cn(
        'grid gap-8 md:gap-12',
        COLUMN_RATIO[value.ratio],
        value.verticalAlign === 'center' ? 'md:items-center' : 'md:items-start',
      )}
    >
      <Column content={value.left} />
      <Column content={value.right} />
    </div>
  );
}

function Stats({ value }: { value: StatsBlock }) {
  return (
    <dl
      className={cn(
        'grid grid-cols-2 border-y',
        value.stats.length === 3 && 'md:grid-cols-3',
        value.stats.length === 4 && 'md:grid-cols-4',
      )}
    >
      {value.stats.map((stat) => (
        <div
          key={stat.key}
          className="flex flex-col gap-1 py-6 pr-4 not-first:pl-4 md:not-first:border-l"
        >
          <dd className="order-first text-display-32 text-foreground tabular-nums sm:text-display-40">
            {stat.value}
          </dd>
          <dt className="text-label-14 text-muted-foreground">{stat.label}</dt>
        </div>
      ))}
    </dl>
  );
}

function SectionIntro({
  eyebrow,
  heading,
  intro,
  inColumn = false,
}: {
  eyebrow?: string;
  heading: string;
  intro?: string;
  inColumn?: boolean;
}) {
  return (
    // Lines up with the reading column, while the cards below use the full width.
    <div className={cn(!inColumn && READING, 'flex flex-col gap-3')}>
      {eyebrow && <p className="text-label-14 font-medium text-muted-foreground">{eyebrow}</p>}
      <h2 className={H2}>{heading}</h2>
      {intro && <p className={cn(P, 'text-muted-foreground')}>{intro}</p>}
    </div>
  );
}

// A card that spans its row lies on its side (photo left, text right) instead of growing a
// photo twice as tall. Literal classes per breakpoint, so Tailwind sees every one.
const CARD_ROW = { base: 'flex-row', sm: 'sm:flex-row', lg: 'lg:flex-row' } as const;
const CARD_COLUMN = { base: 'flex-col', sm: 'sm:flex-col', lg: 'lg:flex-col' } as const;
const MEDIA_SIDE = {
  base: 'w-1/2 shrink-0 border-r border-b-0',
  sm: 'sm:w-1/2 sm:shrink-0 sm:border-r sm:border-b-0',
  lg: 'lg:w-1/2 lg:shrink-0 lg:border-r lg:border-b-0',
} as const;
const MEDIA_TOP = {
  base: 'w-full border-r-0 border-b',
  sm: 'sm:w-full sm:border-r-0 sm:border-b',
  lg: 'lg:w-full lg:border-r-0 lg:border-b',
} as const;

function sideways(spans: Record<'base' | 'sm' | 'lg', number>) {
  const card: string[] = [];
  const media: string[] = [];
  let previous = false;
  for (const bp of ['base', 'sm', 'lg'] as const) {
    const wide = spans[bp] > 1;
    if (wide !== previous) {
      card.push(wide ? CARD_ROW[bp] : CARD_COLUMN[bp]);
      media.push(wide ? MEDIA_SIDE[bp] : MEDIA_TOP[bp]);
    }
    previous = wide;
  }
  return { card: card.join(' '), media: media.join(' ') };
}

function CardGrid({ value, inColumn = false }: { value: CardGridBlock; inColumn?: boolean }) {
  const compact = value.size === 'compact';
  const count = value.cards.length;
  const wideColumns = !inColumn && !compact && count % 3 === 0 ? 3 : 2;
  const columns = compact ? { base: 2, lg: inColumn ? 2 : 4 } : { base: 1, sm: 2, lg: wideColumns };
  const last = sideways(lastRowSpans(count, columns));
  return (
    <div className={cn('flex flex-col', compact ? 'gap-6' : 'gap-8')}>
      <SectionIntro
        eyebrow={value.eyebrow}
        heading={value.heading}
        intro={value.intro}
        inColumn={inColumn}
      />
      <ul
        className={cn(
          'grid sm:grid-cols-2',
          compact ? 'grid-cols-2 gap-3' : 'gap-4',
          !inColumn && compact && 'lg:grid-cols-4',
          !inColumn && !compact && value.cards.length % 3 === 0 && 'lg:grid-cols-3',
        )}
      >
        {value.cards.map((card, index) => (
          <li key={card.key} className={cn('flex', spanRest(index, count, columns))}>
            <div
              className={cn(
                'flex w-full flex-col overflow-hidden rounded-lg border bg-background',
                index === count - 1 && last.card,
              )}
            >
              {card.image ? (
                <div
                  className={cn(
                    'relative border-b bg-surface-subtle',
                    compact ? 'aspect-square' : 'aspect-4/3',
                    index === count - 1 && last.media,
                  )}
                >
                  <Image
                    src={card.image.url}
                    alt={card.image.alt}
                    fill
                    unoptimized
                    sizes={
                      compact ? '(max-width: 640px) 50vw, 240px' : '(max-width: 640px) 100vw, 340px'
                    }
                    className="object-cover"
                  />
                </div>
              ) : null}
              <div className={cn('flex max-w-[65ch] flex-col gap-1.5', compact ? 'p-4' : 'p-6')}>
                <h3 className={compact ? 'text-heading-16 text-foreground' : H3}>{card.title}</h3>
                {card.text && <p className={CAPTION}>{card.text}</p>}
                {card.credit && (
                  <p className="text-label-14 font-medium text-foreground">
                    {card.link ? <TextLink href={card.link}>{card.credit}</TextLink> : card.credit}
                  </p>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Partners grouped by their role, in the order the editor listed them. */
function groupByRole(partners: PartnerGridBlock['partners']) {
  const groups = new Map<string, PartnerGridBlock['partners']>();
  for (const partner of partners) {
    const role = partner.role ?? '';
    groups.set(role, [...(groups.get(role) ?? []), partner]);
  }
  return [...groups.entries()];
}

function PartnerGrid({ value, inColumn = false }: { value: PartnerGridBlock; inColumn?: boolean }) {
  return (
    <div className="flex flex-col gap-8">
      <SectionIntro heading={value.heading} intro={value.intro} inColumn={inColumn} />
      {groupByRole(value.partners).map(([role, partners]) => (
        <div key={role || 'partners'} className="flex flex-col gap-3">
          {role && <p className="text-label-14 font-medium text-muted-foreground">{role}</p>}
          <ul
            className={cn('grid-ruled grid-cols-2 sm:grid-cols-3', !inColumn && 'lg:grid-cols-4')}
          >
            {partners.map((partner, index) => {
              const span = spanRest(
                index,
                partners.length,
                inColumn ? PARTNER_COLUMNS_IN_COLUMN : PARTNER_COLUMNS,
              );
              const tile = (
                <div
                  className={cn(
                    'flex h-full items-center justify-center p-6',
                    partner.url && 'transition-colors hover:bg-surface-subtle',
                  )}
                >
                  {partner.logoUrl ? (
                    <div className="relative h-12 w-full">
                      <Image
                        src={partner.logoUrl}
                        alt={partner.name}
                        fill
                        unoptimized
                        sizes="200px"
                        className={cn('object-contain', monoLogoClass)}
                      />
                    </div>
                  ) : (
                    <span className="flex h-12 items-center text-center text-heading-16 text-foreground">
                      {partner.name}
                    </span>
                  )}
                </div>
              );
              return (
                <li key={partner.key} className={cn('border-r border-b', span)}>
                  {partner.url ? (
                    <a
                      href={partner.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block h-full"
                    >
                      {tile}
                    </a>
                  ) : (
                    tile
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

function LinkedInPosts({ value }: { value: LinkedInBlock }) {
  return (
    <div className="flex flex-col gap-8">
      <SectionIntro heading={value.heading} />
      <div className="grid justify-items-center gap-6 md:grid-cols-2">
        {value.embedUrls.map((src) => (
          <iframe
            key={src}
            src={src}
            title="Embedded LinkedIn post"
            loading="lazy"
            className="h-160 w-full max-w-126 rounded-lg bg-surface-subtle shadow-border"
          />
        ))}
      </div>
    </div>
  );
}

function CallToAction({ value }: { value: CallToActionBlock }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-xl border bg-surface-subtle px-6 py-12 text-center">
      <h2 className={H2}>{value.heading}</h2>
      {value.text && <p className={cn(P, 'max-w-[44ch] text-muted-foreground')}>{value.text}</p>}
      <a href={value.url} className={cn(buttonVariants({ size: 'lg' }), 'mt-2 rounded-full')}>
        {value.label}
      </a>
    </div>
  );
}

/* ------------------------------------------------------------------- body */

const bodyComponents: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p className={cn(READING, P)}>{children}</p>,
    // h1 and h4–h6 are not offered by the schema, but older test documents use them.
    h1: ({ children }) => <h2 className={cn(READING, H2, 'mt-6')}>{children}</h2>,
    h2: ({ children }) => <h2 className={cn(READING, H2, 'mt-6')}>{children}</h2>,
    h3: ({ children }) => <h3 className={cn(READING, H3, 'mt-2')}>{children}</h3>,
    h4: ({ children }) => <h4 className={cn(READING, H3)}>{children}</h4>,
    h5: ({ children }) => <h5 className={cn(READING, H3)}>{children}</h5>,
    h6: ({ children }) => <h6 className={cn(READING, H3)}>{children}</h6>,
    blockquote: ({ children }) => (
      <blockquote className={cn(READING, 'border-l-2 pl-6 text-display-24 text-foreground')}>
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => <ul className={cn(READING, UL)}>{children}</ul>,
    number: ({ children }) => <ol className={cn(READING, OL)}>{children}</ol>,
  },
  marks: {
    link: ({ value, children }) => (
      <TextLink href={(value as { href?: string })?.href}>{children}</TextLink>
    ),
    strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
  },
  types: {
    postImage: ({ value }) => (
      <Figure image={value} sizes="(max-width: 1024px) 100vw, 1024px" className="my-4" />
    ),
    videoEmbed: ({ value }) => (
      <div className="my-4">
        <Video value={value} />
      </div>
    ),
    imageGallery: ({ value }) => (
      <div className="my-6">
        <Gallery value={value} />
      </div>
    ),
    twoColumn: ({ value }) => (
      <div className="my-6">
        <TwoColumn value={value} />
      </div>
    ),
    statsRow: ({ value }) => (
      <div className="my-6">
        <Stats value={value} />
      </div>
    ),
    cardGrid: ({ value }) => (
      <div className="my-8">
        <CardGrid value={value} />
      </div>
    ),
    partnerGrid: ({ value }) => (
      <div className="my-8">
        <PartnerGrid value={value} />
      </div>
    ),
    linkedinPosts: ({ value }) => (
      <div className="my-8">
        <LinkedInPosts value={value} />
      </div>
    ),
    callToAction: ({ value }) => (
      <div className="my-8">
        <CallToAction value={value} />
      </div>
    ),
  },
};

export function PostBody({ body, className }: { body: PostBodyBlock[]; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-6', className)}>
      <PortableText value={body} components={bodyComponents} />
    </div>
  );
}
