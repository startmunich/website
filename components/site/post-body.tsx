import Image from 'next/image';
import { PortableText, type PortableTextComponents } from 'next-sanity';

import { ButtonLink } from '@/components/primitives/button';
import { Card } from '@/components/primitives/card';
import { Eyebrow, Heading, Text } from '@/components/primitives/typography';
import { StatCard } from '@/components/site/stat';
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
 * Renders a post body. Text runs at reading width (`max-w-3xl`); media and
 * layout blocks break out to the full article container (`max-w-5xl`) so a
 * gallery or a partner wall gets room to breathe. Colours come from the
 * surrounding `.theme-*` scope, so the same blocks work in every sub-brand.
 */

const READING = 'mx-auto w-full max-w-3xl';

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
          'relative overflow-hidden rounded-2xl bg-muted',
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
      {image.caption && (
        <figcaption className="text-sm text-muted-foreground">{image.caption}</figcaption>
      )}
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
          'relative overflow-hidden rounded-2xl border border-border bg-scrim',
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
      {value.caption && (
        <figcaption className="text-sm text-muted-foreground">{value.caption}</figcaption>
      )}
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
        {grid.map((image) => (
          <Figure key={image._key} image={image} fill sizes="(max-width: 768px) 50vw, 340px" />
        ))}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- layout */

/** Rich text inside a column: same styles as the body, minus the reading-width cap. */
const columnComponents: PortableTextComponents = {
  block: {
    normal: ({ children }) => <Text>{children}</Text>,
    h2: ({ children }) => <Heading size="h3">{children}</Heading>,
    h3: ({ children }) => (
      <Heading as="h3" size="h4" className="text-xl">
        {children}
      </Heading>
    ),
    blockquote: ({ children }) => (
      <blockquote className="border-l-4 border-primary pl-5 text-xl font-bold text-foreground">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul className="list-disc space-y-2 pl-6 text-muted-foreground marker:text-primary lg:text-lg">
        {children}
      </ul>
    ),
    number: ({ children }) => (
      <ol className="list-decimal space-y-2 pl-6 text-muted-foreground marker:text-primary lg:text-lg">
        {children}
      </ol>
    ),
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
      className="font-semibold text-primary underline-offset-4 hover:underline"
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
    <div
      className={cn(
        'grid grid-cols-2 gap-4',
        value.stats.length === 3 && 'md:grid-cols-3',
        value.stats.length === 4 && 'md:grid-cols-4',
      )}
    >
      {value.stats.map((stat, i) => (
        <StatCard
          key={stat.key}
          value={stat.value}
          label={stat.label}
          variant={i === 0 ? 'highlight' : 'default'}
        />
      ))}
    </div>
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
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <Heading size="h3">{heading}</Heading>
      {intro && <Text>{intro}</Text>}
    </div>
  );
}

function CardGrid({ value, inColumn = false }: { value: CardGridBlock; inColumn?: boolean }) {
  const compact = value.size === 'compact';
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
          compact ? 'grid-cols-2 gap-3' : 'gap-6',
          !inColumn && compact && 'lg:grid-cols-4',
          !inColumn && !compact && value.cards.length % 3 === 0 && 'lg:grid-cols-3',
        )}
      >
        {value.cards.map((card) => (
          <li key={card.key} className="flex">
            <Card size={compact ? 'sm' : 'default'} className="w-full pt-0">
              {card.image ? (
                <div
                  data-slot="card-media"
                  className={cn('relative', compact ? 'aspect-square' : 'aspect-4/3')}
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
              ) : (
                <div className="h-1 bg-primary" />
              )}
              <div className="flex flex-col gap-1.5 px-(--card-spacing)">
                <Heading as="h3" size="h4" className={cn(compact && 'text-base')}>
                  {card.title}
                </Heading>
                {card.text && <Text variant="small">{card.text}</Text>}
                {card.credit && (
                  <Text variant="small" className="font-semibold text-primary">
                    {card.link ? <TextLink href={card.link}>{card.credit}</TextLink> : card.credit}
                  </Text>
                )}
              </div>
            </Card>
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
          {role && <Text variant="label">{role}</Text>}
          <ul
            className={cn('grid grid-cols-2 gap-3 sm:grid-cols-3', !inColumn && 'lg:grid-cols-4')}
          >
            {partners.map((partner) => {
              const tile = (
                <Card
                  size="sm"
                  interactive={Boolean(partner.url)}
                  className="h-full items-center justify-center"
                >
                  {partner.logoUrl ? (
                    <div className="relative h-12 w-full">
                      <Image
                        src={partner.logoUrl}
                        alt={partner.name}
                        fill
                        unoptimized
                        sizes="200px"
                        className="object-contain"
                      />
                    </div>
                  ) : (
                    <span className="flex h-12 items-center text-center text-base leading-tight font-black text-foreground">
                      {partner.name}
                    </span>
                  )}
                </Card>
              );
              return (
                <li key={partner.key}>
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
            className="h-[640px] w-full max-w-[504px] rounded-2xl border border-border bg-logo-surface"
          />
        ))}
      </div>
    </div>
  );
}

function CallToAction({ value }: { value: CallToActionBlock }) {
  return (
    <Card variant="highlight" size="lg" className="items-center text-center">
      <Heading size="h3">{value.heading}</Heading>
      {value.text && (
        <Text variant="lead" className="max-w-[44ch]">
          {value.text}
        </Text>
      )}
      <ButtonLink href={value.url} size="lg" className="mt-2">
        {value.label}
      </ButtonLink>
    </Card>
  );
}

/* ------------------------------------------------------------------- body */

const bodyComponents: PortableTextComponents = {
  block: {
    normal: ({ children }) => <Text className={READING}>{children}</Text>,
    // h1 and h4–h6 are not offered by the schema, but older test documents use them.
    h1: ({ children }) => (
      <Heading size="h3" as="h2" className={cn(READING, 'mt-6')}>
        {children}
      </Heading>
    ),
    h2: ({ children }) => (
      <Heading size="h3" className={cn(READING, 'mt-6')}>
        {children}
      </Heading>
    ),
    h3: ({ children }) => (
      <Heading as="h3" size="h4" className={cn(READING, 'mt-2 text-xl')}>
        {children}
      </Heading>
    ),
    h4: ({ children }) => (
      <Heading as="h4" size="h4" className={READING}>
        {children}
      </Heading>
    ),
    h5: ({ children }) => (
      <Heading as="h5" size="h4" className={READING}>
        {children}
      </Heading>
    ),
    h6: ({ children }) => (
      <Heading as="h6" size="h4" className={READING}>
        {children}
      </Heading>
    ),
    blockquote: ({ children }) => (
      <blockquote
        className={cn(
          READING,
          'border-l-4 border-primary pl-6 text-2xl leading-snug font-bold text-foreground',
        )}
      >
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul
        className={cn(
          READING,
          'list-disc space-y-2 pl-6 text-muted-foreground marker:text-primary lg:text-lg',
        )}
      >
        {children}
      </ul>
    ),
    number: ({ children }) => (
      <ol
        className={cn(
          READING,
          'list-decimal space-y-2 pl-6 text-muted-foreground marker:text-primary lg:text-lg',
        )}
      >
        {children}
      </ol>
    ),
  },
  marks: {
    link: ({ value, children }) => (
      <TextLink href={(value as { href?: string })?.href}>{children}</TextLink>
    ),
    strong: ({ children }) => <strong className="font-bold text-foreground">{children}</strong>,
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
