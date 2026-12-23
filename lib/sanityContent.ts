import 'server-only';

import type { Company, Founder, MemberStory, NewsItem, Partner, Startup } from '@/lib/types';
import { sanityFetch } from '@/sanity/client';
import {
  FEATURED_PARTNERS_QUERY,
  FEATURED_STARTUPS_QUERY,
  MEMBER_STORIES_QUERY,
  NETWORK_COMPANIES_QUERY,
  NEWS_ITEMS_QUERY,
  PARTNERS_QUERY,
  STARTUP_BY_LEGACY_ID_QUERY,
  STARTUPS_QUERY,
} from '@/sanity/queries';

/**
 * Every read below goes through `sanityFetch`, which tags the result with the
 * document type so `/api/revalidate` can invalidate it the moment an editor
 * publishes. The one-hour ISR window stays as the fallback for when the webhook
 * is not configured — see `sanityFetch` for why it is not disabled outright.
 *
 * Each call names its `type` explicitly rather than inferring it, so adding a
 * query without a tag fails the typecheck rather than silently never
 * revalidating.
 */

/**
 * Pick a usable URL out of a projected Sanity image field.
 *
 * Sanity image references carry no width, so the CDN serves the original asset.
 * Passing an explicit `?w=` asks for a width-appropriate variant, which keeps
 * the transfer small now that the site no longer routes these through Vercel's
 * image optimiser.
 */
function imageUrl(
  image: { asset?: { url?: string } } | null | undefined,
  width?: number,
): string | undefined {
  const url = image?.asset?.url;
  if (!url) return undefined;
  return width ? `${url}?w=${width}&auto=format` : url;
}

/** Deterministic identicon fallback, replacing the old `ui-avatars.com` calls. */
function fallbackAvatar(name: string, size: number, background: string): string {
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&size=${size}&background=${background}&color=fff`;
}

/* --------------------------------------------------------------- startups */

interface StartupProjection {
  _id: string;
  id?: string | null;
  name?: string | null;
  website?: string | null;
  summary?: string | null;
  description?: string | null;
  logoUrl?: { asset?: { url?: string } } | null;
  foundingYear?: number | null;
  category?: string[] | null;
  isSpotlight?: boolean | null;
  isYCombinatorAlumni?: boolean | null;
  isMTZ?: boolean | null;
  isEWOR?: boolean | null;
  companyLinkedin?: string | null;
  milestones?: string | null;
  supportingPrograms?: string | null;
  founders?: Array<{
    name?: string | null;
    role?: string | null;
    batch?: string | null;
    imageUrl?: { asset?: { url?: string } } | null;
    linkedin?: string | null;
  }> | null;
}

/**
 * NocoDB stored `traderepublic.com/de-de` without a scheme, and the site
 * rendered it by stripping `https://`. Keep both ends of that behaviour so the
 * displayed host string is unchanged.
 */
function displayWebsite(website: string | null | undefined): string {
  return (website || '').replace(/^https?:\/\//, '');
}

function transformStartup(row: StartupProjection): Company {
  const name = row.name || 'Unnamed Startup';

  const founders: Founder[] = (row.founders ?? []).flatMap((founder) =>
    founder.name
      ? [
          {
            name: founder.name,
            role: founder.role || 'Founder',
            batch: (founder.batch || '').trim(),
            // No photo: the avatar shows the founder's initials (PersonAvatar), not a generated image.
            imageUrl: imageUrl(founder.imageUrl, 160),
            linkedinUrl: founder.linkedin || undefined,
          },
        ]
      : [],
  );

  return {
    id: row.id || row._id,
    name,
    website: displayWebsite(row.website),
    summary: row.summary || 'No description available',
    description: row.description || row.summary || 'No description available',
    // The old code fell back to a generated identicon when a logo was missing.
    logoUrl:
      imageUrl(row.logoUrl, 600) ??
      `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&size=300&background=00002c&color=fff&bold=true&font-size=0.4`,
    foundingYear: row.foundingYear ?? new Date().getFullYear(),
    category: row.category?.length ? row.category : ['Other'],
    founders,
    isSpotlight: row.isSpotlight ?? false,
    isYCombinator: row.isYCombinatorAlumni ?? false,
    companyLinkedin: row.companyLinkedin || undefined,
    milestones: row.milestones || undefined,
    supportingPrograms: row.supportingPrograms || undefined,
    isMTZ: row.isMTZ ?? false,
    isEWOR: row.isEWOR ?? false,
  };
}

/**
 * All startups for the directory.
 *
 * Degrades to an empty list when Sanity is unreachable, matching the previous
 * NocoDB behaviour so a preview build still renders.
 */
export async function getAllStartups(): Promise<Company[]> {
  try {
    const rows = await sanityFetch<StartupProjection[]>({
      query: STARTUPS_QUERY,
      type: 'startup',
    });
    return (rows || []).map(transformStartup);
  } catch (error) {
    console.error('Error fetching startups from Sanity:', error);
    return [];
  }
}

/** A single startup by its legacy NocoDB id, or null when it no longer exists. */
export async function getStartupById(id: string): Promise<Company | null> {
  try {
    const row = await sanityFetch<StartupProjection | null>({
      query: STARTUP_BY_LEGACY_ID_QUERY,
      params: { id },
      type: 'startup',
    });
    return row ? transformStartup(row) : null;
  } catch (error) {
    console.error(`Error fetching startup ${id} from Sanity:`, error);
    return null;
  }
}

/** Home page marquee: spotlight startups plus the total for the counter. */
export async function getFeaturedStartups(): Promise<{
  featuredStartups: Startup[];
  totalStartups: number;
}> {
  try {
    const data = await sanityFetch<{
      total?: number;
      startups?: StartupProjection[];
    }>({
      query: FEATURED_STARTUPS_QUERY,
      type: 'startup',
    });
    const rows = data?.startups || [];
    return {
      featuredStartups: rows.map((row) => {
        const name = row.name || 'Startup';
        return {
          id: (row.id || row._id) as Startup['id'],
          name,
          logoUrl:
            imageUrl(row.logoUrl, 600) ??
            `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&size=300&background=00002c&color=fff&bold=true&font-size=0.4`,
          isSpotlight: row.isSpotlight ?? false,
          isYCombinator: row.isYCombinatorAlumni ?? false,
          isEWOR: row.isEWOR ?? false,
        };
      }),
      totalStartups: data?.total ?? 0,
    };
  } catch (error) {
    console.error('Error fetching featured startups from Sanity:', error);
    return { featuredStartups: [], totalStartups: 0 };
  }
}

/* --------------------------------------------------------------- partners */

interface PartnerProjection {
  _id: string;
  name?: string | null;
  category?: string | null;
  logoUrl?: { asset?: { url?: string } } | null;
  logoNoBackgroundUrl?: { asset?: { url?: string } } | null;
  isFeatured?: boolean | null;
}

function transformPartner(row: PartnerProjection): Partner {
  const name = row.name || 'Unnamed Partner';
  return {
    // The document id keeps React keys stable across refetches, which the old
    // `String(record.Id ?? record.Name ?? ...)` fallback was doing too.
    id: row._id,
    name,
    category: row.category || 'Other',
    logoUrl: imageUrl(row.logoUrl, 600) ?? fallbackAvatar(name, 300, '4f46e5'),
    featured: row.isFeatured ?? false,
  };
}

export async function getAllPartners(): Promise<Partner[]> {
  try {
    const rows = await sanityFetch<PartnerProjection[]>({
      query: PARTNERS_QUERY,
      type: 'partner',
    });
    return (rows || []).map(transformPartner);
  } catch (error) {
    console.error('Error fetching partners from Sanity:', error);
    return [];
  }
}

/**
 * Home page partner strip — featured and visible only.
 *
 * The strip sits on the dark brand background, so it renders the transparent
 * `logoNoBackground` variant and falls back to the main logo when that was
 * never uploaded. This matches the old NocoDB home query, which read
 * `LogoNoBackground` and fell back to a generated identicon.
 */
export async function getFeaturedPartners(): Promise<Partner[]> {
  try {
    const rows = await sanityFetch<PartnerProjection[]>({
      query: FEATURED_PARTNERS_QUERY,
      type: 'partner',
    });
    return (rows || []).map((row) => {
      const transparent = imageUrl(row.logoNoBackgroundUrl, 600);
      const base = transformPartner(row);
      return transparent ? { ...base, logoUrl: transparent } : base;
    });
  } catch (error) {
    console.error('Error fetching featured partners from Sanity:', error);
    return [];
  }
}

/* -------------------------------------------------------- network companies */

export interface MemberNetworkLogo {
  id: string;
  name: string;
  type: string;
  logoUrl: string;
}

export async function getNetworkCompanies(): Promise<MemberNetworkLogo[]> {
  try {
    const rows = await sanityFetch<
      {
        _id: string;
        name?: string | null;
        type?: string | null;
        logoUrl?: { asset?: { url?: string } } | null;
      }[]
    >({
      query: NETWORK_COMPANIES_QUERY,
      type: 'networkCompany',
    });
    return (rows || []).map((row) => ({
      id: row._id,
      name: row.name || 'Company',
      type: row.type || 'Other',
      logoUrl: imageUrl(row.logoUrl, 300) || '',
    }));
  } catch (error) {
    console.error('Error fetching network companies from Sanity:', error);
    return [];
  }
}

/* -------------------------------------------------------------- news items */

export async function getNewsItems(): Promise<NewsItem[]> {
  try {
    const rows = await sanityFetch<
      {
        _id: string;
        title?: string | null;
        description?: string | null;
        url?: string | null;
        imageUrl?: { asset?: { url?: string } } | null;
      }[]
    >({
      query: NEWS_ITEMS_QUERY,
      type: 'newsItem',
    });
    return (rows || []).map((row) => ({
      id: row._id,
      title: row.title || '',
      description: row.description || '',
      url: row.url || '',
      imageUrl: imageUrl(row.imageUrl, 800) || '',
    }));
  } catch (error) {
    console.error('Error fetching news items from Sanity:', error);
    return [];
  }
}

/* ----------------------------------------------------------- member stories */

/**
 * Stock portraits uploaded with the seed `memberStory` documents (Dorian Wegner,
 * Lucas Meyer, Anna Schmidt). They are not photos of real members, so they are
 * never shown: those stories fall back to initials until a real headshot is
 * uploaded in Sanity (a new upload gets a new asset id and shows up again).
 */
const STOCK_PORTRAIT_ASSETS = [
  'fb953a300d93831e29fe389b2fe767fb94ebe81d',
  '02cd34e8e5893e8c597d698e4360a6142beec2a4',
  '8c2a722ed05bd12a1c12e816c09fa90fab1e801c',
];

const isStockPortrait = (url: string | undefined) =>
  !!url && STOCK_PORTRAIT_ASSETS.some((asset) => url.includes(asset));

export async function getMemberStories(): Promise<MemberStory[]> {
  try {
    const rows = await sanityFetch<
      {
        _id: string;
        name?: string | null;
        role?: string | null;
        company?: string | null;
        quote?: string | null;
        portrait?: { asset?: { url?: string } } | null;
      }[]
    >({
      query: MEMBER_STORIES_QUERY,
      type: 'memberStory',
    });
    return (rows || [])
      .filter((row) => row.name && row.quote)
      .map((row) => ({
        id: row._id,
        name: row.name || '',
        role: [row.role, row.company].filter(Boolean).join(', '),
        quote: (row.quote || '').trim(),
        portraitUrl: isStockPortrait(row.portrait?.asset?.url)
          ? undefined
          : imageUrl(row.portrait, 160),
      }));
  } catch (error) {
    console.error('Error fetching member stories from Sanity:', error);
    return [];
  }
}
