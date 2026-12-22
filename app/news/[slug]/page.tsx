import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { Photo } from '@/components/site/photo';
import { PostBody } from '@/components/site/post-body';
import { TextLink } from '@/components/site/text-link';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Container } from '@/components/ui/section';
import { type SubBrand, ThemeScope } from '@/components/ui/theme-scope';
import { OG_IMAGES } from '@/lib/metadata';
import { getPostBySlug, type PostTheme } from '@/lib/posts';

export const revalidate = 3600;
export const dynamic = 'force-dynamic';

const BASE = 'https://www.startmunich.de';

/** Sub-brand per post theme; `default` keeps the START Munich tokens. */
const POST_SUB_BRAND: Record<PostTheme, SubBrand | undefined> = {
  default: undefined,
  rtsh: 'hack',
  // Labs has no CI palette, so its posts use the main START Munich tokens.
  labs: undefined,
  rtss: 'summit',
};

const CATEGORY_LABEL: Record<string, string> = {
  news: 'News',
  blogPost: 'Blog',
  other: 'Story',
};

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: 'News' };

  const url = `${BASE}/news/${post.slug}`;
  // A post is the one place a page-specific OG image beats the shared logo:
  // the cover photo is what makes a recap worth clicking when it is shared.
  const images = post.image
    ? [{ url: post.image.url, alt: post.image.alt || post.title }]
    : OG_IMAGES;

  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: url },
    openGraph: {
      url,
      title: `${post.title} | START Munich`,
      description: post.description,
      type: 'article',
      publishedTime: post.publishedAt,
      authors: post.author ? [post.author.name] : undefined,
      images,
    },
  };
}

function formatDate(iso?: string) {
  if (!iso) return undefined;
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Europe/Berlin',
  }).format(new Date(iso));
}

export default async function NewsPostPage({ params }: Params) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const date = formatDate(post.publishedAt);
  const category = CATEGORY_LABEL[post.category] ?? 'News';

  const subBrand = POST_SUB_BRAND[post.theme];
  const article = (
    <article className="bg-background text-foreground">
      <Container size="article" className="flex flex-col gap-6 pt-12 md:pt-20">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/news" />}>News</BreadcrumbLink>
            </BreadcrumbItem>
            {category !== 'News' && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>{category}</BreadcrumbPage>
                </BreadcrumbItem>
              </>
            )}
          </BreadcrumbList>
        </Breadcrumb>
        <h1 className="text-display-40 text-balance text-foreground md:text-display-48">
          {post.title}
        </h1>
        {post.description && (
          <p className="text-copy-18 text-pretty text-muted-foreground md:text-copy-20">
            {post.description}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-label-14 text-muted-foreground">
          {post.author && (
            <span className="flex items-center gap-2">
              {post.author.imageUrl && (
                <Image
                  src={post.author.imageUrl}
                  alt=""
                  width={24}
                  height={24}
                  unoptimized
                  className="size-6 rounded-full object-cover"
                />
              )}
              {post.author.linkedin ? (
                <a
                  href={post.author.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-foreground hover:underline"
                >
                  {post.author.name}
                </a>
              ) : (
                <span className="font-medium text-foreground">{post.author.name}</span>
              )}
            </span>
          )}
          {post.author && date && <span aria-hidden="true">·</span>}
          {date && <time dateTime={post.publishedAt}>{date}</time>}
        </div>
      </Container>

      {post.image && (
        <div className="mx-auto mt-10 w-full max-w-5xl px-(--page-margin) md:mt-14">
          <Photo
            src={post.image.url}
            alt={post.image.alt}
            priority
            sizes="(max-width: 1024px) 100vw, 1024px"
            placeholder={post.image.lqip ? 'blur' : 'empty'}
            blurDataURL={post.image.lqip}
            className="aspect-video"
          />
        </div>
      )}

      <div className="mx-auto w-full max-w-5xl px-(--page-margin) py-12 md:py-20">
        <PostBody body={post.body} />
      </div>

      <div className="mx-auto w-full max-w-5xl border-t px-(--page-margin) py-10">
        <TextLink href="/news">All news</TextLink>
      </div>
    </article>
  );

  // A themed band inside a START page: the site header's menus keep START colours.
  return subBrand ? (
    <ThemeScope theme={subBrand} portals={false}>
      {article}
    </ThemeScope>
  ) : (
    article
  );
}
