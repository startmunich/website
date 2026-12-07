import 'server-only';

import type { PortableTextBlock } from 'next-sanity';

import { sanityFetch } from '@/sanity/client';
import { POST_BY_SLUG_QUERY, POST_SLUGS_QUERY } from '@/sanity/queries';

/*
 * News / blog posts from Sanity, rendered at /news/[slug].
 *
 * The body is a Portable Text array that mixes text blocks with the custom
 * blocks defined in the `website-cms` repo (`schemaTypes/objects/`). Each
 * custom block is normalised here into a small, fully-populated shape so the
 * renderer never has to defend against half-filled CMS documents; a block the
 * transform cannot use (no image asset, no partners) is dropped.
 */

/* ------------------------------------------------------------------ types */

export type PostTheme = 'default' | 'rtsh' | 'labs' | 'rtss';

export interface PostImage {
  url: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
  lqip?: string;
}

interface Keyed {
  _key: string;
}

export interface PostImageBlock extends Keyed, PostImage {
  _type: 'postImage';
}

export interface VideoBlock extends Keyed {
  _type: 'videoEmbed';
  title: string;
  /** An uploaded MP4/WebM on the Sanity CDN. Preferred over `embedUrl`. */
  fileUrl?: string;
  posterUrl?: string;
  /** An iframe-safe player URL (YouTube nocookie, Vimeo, Drive preview). */
  embedUrl?: string;
  caption?: string;
  orientation: 'landscape' | 'portrait' | 'square';
}

export interface GalleryBlock extends Keyed {
  _type: 'imageGallery';
  heading?: string;
  layout: 'grid' | 'featured';
  images: (PostImage & Keyed)[];
}

/** What a column of a two-column layout may hold: everything but another layout. */
export type ColumnBlock =
  PortableTextBlock | PostImageBlock | VideoBlock | PartnerGridBlock | CardGridBlock | StatsBlock;
export type ColumnContent = ColumnBlock[];

export interface TwoColumnBlock extends Keyed {
  _type: 'twoColumn';
  ratio: 'equal' | 'narrowLeft' | 'narrowRight';
  verticalAlign: 'start' | 'center';
  left: ColumnContent;
  right: ColumnContent;
}

export interface StatsBlock extends Keyed {
  _type: 'statsRow';
  stats: { key: string; value: string; label: string }[];
}

export interface CardGridBlock extends Keyed {
  _type: 'cardGrid';
  eyebrow?: string;
  heading: string;
  intro?: string;
  size: 'regular' | 'compact';
  cards: {
    key: string;
    title: string;
    text?: string;
    credit?: string;
    link?: string;
    image?: PostImage;
  }[];
}

export interface PartnerGridBlock extends Keyed {
  _type: 'partnerGrid';
  heading: string;
  intro?: string;
  /** Without a logo the partner renders as a name tile. */
  partners: { key: string; name: string; logoUrl?: string; url?: string; role?: string }[];
}

export interface LinkedInBlock extends Keyed {
  _type: 'linkedinPosts';
  heading: string;
  /** `https://www.linkedin.com/embed/feed/update/urn:li:…` iframe URLs. */
  embedUrls: string[];
}

export interface CallToActionBlock extends Keyed {
  _type: 'callToAction';
  heading: string;
  text?: string;
  label: string;
  url: string;
}

export type PostBodyBlock =
  | PortableTextBlock
  | PostImageBlock
  | VideoBlock
  | GalleryBlock
  | TwoColumnBlock
  | StatsBlock
  | CardGridBlock
  | PartnerGridBlock
  | LinkedInBlock
  | CallToActionBlock;

export interface Post {
  id: string;
  title: string;
  slug: string;
  category: string;
  description: string;
  publishedAt?: string;
  theme: PostTheme;
  image?: PostImage;
  author?: { name: string; linkedin?: string; imageUrl?: string };
  body: PostBodyBlock[];
}

/* ------------------------------------------------------ projection shapes */

interface ImageProjection {
  _key?: string;
  alt?: string | null;
  caption?: string | null;
  asset?: {
    url?: string | null;
    lqip?: string | null;
    dimensions?: { width?: number; height?: number } | null;
  } | null;
}

/** A raw body entry: any block type, with every custom field optional. */
interface BlockProjection extends ImageProjection {
  _type?: string;
  _key?: string;
  // videoEmbed
  title?: string | null;
  url?: string | null;
  fileUrl?: string | null;
  posterUrl?: string | null;
  orientation?: string | null;
  // imageGallery
  heading?: string | null;
  layout?: string | null;
  images?: ImageProjection[] | null;
  // twoColumn
  ratio?: string | null;
  verticalAlign?: string | null;
  left?: BlockProjection[] | null;
  right?: BlockProjection[] | null;
  // statsRow
  stats?: { _key?: string; value?: string | null; label?: string | null }[] | null;
  // cardGrid
  eyebrow?: string | null;
  intro?: string | null;
  size?: string | null;
  cards?:
    | {
        _key?: string;
        title?: string | null;
        text?: string | null;
        credit?: string | null;
        link?: string | null;
        image?: ImageProjection | null;
      }[]
    | null;
  // partnerGrid
  partners?:
    | {
        _key?: string;
        name?: string | null;
        logoUrl?: string | null;
        url?: string | null;
        role?: string | null;
      }[]
    | null;
  // linkedinPosts
  posts?: string[] | null;
  // callToAction
  text?: string | null;
  label?: string | null;
}

interface PostProjection {
  _id: string;
  title?: string | null;
  slug?: string | null;
  category?: string | null;
  description?: string | null;
  publishedAt?: string | null;
  theme?: string | null;
  image?: ImageProjection | null;
  author?: {
    name?: string | null;
    linkedin?: string | null;
    imageUrl?: { asset?: { url?: string | null } | null } | null;
  } | null;
  body?: BlockProjection[] | null;
}

/* ------------------------------------------------------------- transforms */

const THEMES: PostTheme[] = ['default', 'rtsh', 'labs', 'rtss'];

/** Sanity CDN width variant; keeps a 4000px camera original off the wire. */
function sized(url: string, width: number): string {
  return `${url}?w=${width}&auto=format&fit=max`;
}

function transformImage(image: ImageProjection | null | undefined, width = 1600) {
  const url = image?.asset?.url;
  if (!url) return undefined;
  const result: PostImage = {
    url: sized(url, width),
    alt: image.alt || '',
    caption: image.caption || undefined,
    width: image.asset?.dimensions?.width,
    height: image.asset?.dimensions?.height,
    lqip: image.asset?.lqip || undefined,
  };
  return result;
}

const YOUTUBE_HOSTS = new Set(['youtube.com', 'm.youtube.com', 'music.youtube.com']);
const YOUTUBE_ID = /^[\w-]{6,}$/;

/**
 * Turn a pasted video link into an embeddable player URL, or `undefined` when
 * the host is not one we embed. YouTube goes through `youtube-nocookie.com`.
 */
export function toVideoEmbedUrl(raw: string): string | undefined {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return undefined;
  }
  const host = url.hostname.replace(/^www\./, '');

  if (host === 'youtu.be') {
    const id = url.pathname.slice(1);
    return YOUTUBE_ID.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : undefined;
  }
  if (YOUTUBE_HOSTS.has(host)) {
    const id =
      url.searchParams.get('v') || url.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/)?.[1];
    return id && YOUTUBE_ID.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : undefined;
  }
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const id = url.pathname.match(/(\d{6,})/)?.[1];
    return id ? `https://player.vimeo.com/video/${id}` : undefined;
  }
  if (host === 'drive.google.com') {
    const id = url.pathname.match(/\/file\/d\/([^/]+)/)?.[1] || url.searchParams.get('id');
    return id ? `https://drive.google.com/file/d/${id}/preview` : undefined;
  }
  return undefined;
}

/**
 * Turn a LinkedIn post link into its embed URL. Accepts `/feed/update/urn:li:…`
 * and `/posts/<slug>-activity-<id>-…` share links.
 */
export function toLinkedInEmbedUrl(raw: string): string | undefined {
  const urn = raw.match(/urn:li:(activity|share|ugcPost):(\d+)/);
  if (urn) return `https://www.linkedin.com/embed/feed/update/urn:li:${urn[1]}:${urn[2]}`;
  const activity = raw.match(/activity-(\d{10,})/);
  if (activity) return `https://www.linkedin.com/embed/feed/update/urn:li:activity:${activity[1]}`;
  return undefined;
}

const COLUMN_TYPES = new Set([
  'block',
  'postImage',
  'videoEmbed',
  'partnerGrid',
  'cardGrid',
  'statsRow',
]);

function transformColumn(entries: BlockProjection[] | null | undefined): ColumnContent {
  return (entries || []).flatMap((entry) =>
    COLUMN_TYPES.has(entry._type || '') ? (transformBlock(entry) as ColumnContent) : [],
  );
}

function transformBlock(block: BlockProjection): PostBodyBlock[] {
  const _key = block._key || '';

  switch (block._type) {
    case 'block':
      return [block as unknown as PortableTextBlock];

    case 'postImage': {
      const image = transformImage(block);
      return image ? [{ _type: 'postImage', _key, ...image }] : [];
    }

    case 'videoEmbed': {
      const embedUrl = block.url ? toVideoEmbedUrl(block.url) : undefined;
      if (!block.fileUrl && !embedUrl) return [];
      return [
        {
          _type: 'videoEmbed',
          _key,
          title: block.title || 'Video',
          fileUrl: block.fileUrl || undefined,
          posterUrl: block.posterUrl ? sized(block.posterUrl, 1600) : undefined,
          embedUrl,
          caption: block.caption || undefined,
          orientation:
            block.orientation === 'portrait' || block.orientation === 'square'
              ? block.orientation
              : 'landscape',
        },
      ];
    }

    case 'imageGallery': {
      const images = (block.images || []).flatMap((img, i) => {
        const image = transformImage(img, 1200);
        return image ? [{ _key: img._key || String(i), ...image }] : [];
      });
      if (images.length === 0) return [];
      return [
        {
          _type: 'imageGallery',
          _key,
          heading: block.heading || undefined,
          layout: block.layout === 'featured' ? 'featured' : 'grid',
          images,
        },
      ];
    }

    case 'twoColumn':
      return [
        {
          _type: 'twoColumn',
          _key,
          ratio:
            block.ratio === 'narrowLeft' || block.ratio === 'narrowRight' ? block.ratio : 'equal',
          verticalAlign: block.verticalAlign === 'start' ? 'start' : 'center',
          left: transformColumn(block.left),
          right: transformColumn(block.right),
        },
      ];

    case 'statsRow': {
      const stats = (block.stats || []).flatMap((s, i) =>
        s.value && s.label ? [{ key: s._key || String(i), value: s.value, label: s.label }] : [],
      );
      return stats.length ? [{ _type: 'statsRow', _key, stats }] : [];
    }

    case 'cardGrid': {
      const cards = (block.cards || []).flatMap((c, i) =>
        c.title
          ? [
              {
                key: c._key || String(i),
                title: c.title,
                text: c.text || undefined,
                credit: c.credit || undefined,
                link: c.link || undefined,
                image: transformImage(c.image, 900),
              },
            ]
          : [],
      );
      if (!block.heading || cards.length === 0) return [];
      return [
        {
          _type: 'cardGrid',
          _key,
          eyebrow: block.eyebrow || undefined,
          heading: block.heading,
          intro: block.intro || undefined,
          size: block.size === 'compact' ? 'compact' : 'regular',
          cards,
        },
      ];
    }

    case 'partnerGrid': {
      const partners = (block.partners || []).flatMap((p, i) =>
        p.name
          ? [
              {
                key: p._key || String(i),
                name: p.name,
                logoUrl: p.logoUrl ? sized(p.logoUrl, 400) : undefined,
                url: p.url || undefined,
                role: p.role || undefined,
              },
            ]
          : [],
      );
      if (partners.length === 0) return [];
      return [
        {
          _type: 'partnerGrid',
          _key,
          heading: block.heading || 'Our partners',
          intro: block.intro || undefined,
          partners,
        },
      ];
    }

    case 'linkedinPosts': {
      // An empty list is the editor's placeholder: render nothing until links arrive.
      const embedUrls = (block.posts || []).flatMap((p) => {
        const embed = toLinkedInEmbedUrl(p);
        return embed ? [embed] : [];
      });
      if (embedUrls.length === 0) return [];
      return [
        { _type: 'linkedinPosts', _key, heading: block.heading || 'From LinkedIn', embedUrls },
      ];
    }

    case 'callToAction':
      if (!block.heading || !block.label || !block.url) return [];
      return [
        {
          _type: 'callToAction',
          _key,
          heading: block.heading,
          text: block.text || undefined,
          label: block.label,
          url: block.url,
        },
      ];

    default:
      // Unknown block from a newer schema: skip rather than crash the page.
      return [];
  }
}

function transformPost(row: PostProjection): Post {
  const theme = THEMES.includes(row.theme as PostTheme) ? (row.theme as PostTheme) : 'default';
  return {
    id: row._id,
    title: row.title || 'Untitled',
    slug: row.slug || '',
    category: row.category || 'news',
    description: row.description || '',
    publishedAt: row.publishedAt || undefined,
    theme,
    image: transformImage(row.image, 2000),
    author: row.author?.name
      ? {
          name: row.author.name,
          linkedin: row.author.linkedin || undefined,
          imageUrl: row.author.imageUrl?.asset?.url
            ? sized(row.author.imageUrl.asset.url, 96)
            : undefined,
        }
      : undefined,
    body: (row.body || []).flatMap(transformBlock),
  };
}

/* ---------------------------------------------------------------- fetches */

export async function getPostBySlug(slug: string): Promise<Post | null> {
  try {
    const row = await sanityFetch<PostProjection | null>({
      query: POST_BY_SLUG_QUERY,
      params: { slug },
      type: 'post',
    });
    return row ? transformPost(row) : null;
  } catch (error) {
    console.error(`Error fetching post "${slug}" from Sanity:`, error);
    return null;
  }
}

export async function getPostSlugs(): Promise<{ slug: string; updatedAt?: string }[]> {
  try {
    const rows = await sanityFetch<{ slug?: string | null; updatedAt?: string | null }[]>({
      query: POST_SLUGS_QUERY,
      type: 'post',
    });
    return (rows || []).flatMap((r) =>
      r.slug ? [{ slug: r.slug, updatedAt: r.updatedAt || undefined }] : [],
    );
  } catch (error) {
    console.error('Error fetching post slugs from Sanity:', error);
    return [];
  }
}
