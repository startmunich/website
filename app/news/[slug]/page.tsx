import { ArrowLeftIcon } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { Container } from '@/components/primitives/section';
import { Eyebrow, Heading, Text } from '@/components/primitives/typography';
import { PostBody } from '@/components/site/post-body';
import { OG_IMAGES } from '@/lib/metadata';
import { getPostBySlug, type PostTheme } from '@/lib/posts';
import { cn } from '@/lib/utils';

export const revalidate = 3600;
export const dynamic = 'force-dynamic';

const BASE = 'https://www.startmunich.de';

/** Sub-brand scope per post theme; `default` keeps the START Munich tokens. */
const THEME_CLASS: Record<PostTheme, string> = {
  default: '',
  rtsh: 'theme-hack [--radius:1rem]',
  // Labs has no CI palette, so its posts use the main START Munich tokens.
  labs: '',
  rtss: 'theme-summit',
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

  return (
    <article className={cn('bg-background text-foreground', THEME_CLASS[post.theme])}>
      <header className="relative flex min-h-[70svh] flex-col justify-end overflow-hidden pt-32 pb-12 md:pb-16">
        {post.image && (
          <Image
            src={post.image.url}
            alt={post.image.alt}
            fill
            priority
            unoptimized
            sizes="100vw"
            placeholder={post.image.lqip ? 'blur' : 'empty'}
            blurDataURL={post.image.lqip}
            className="object-cover"
          />
        )}
        <div className="absolute inset-0 bg-linear-to-b from-background/60 via-background/75 to-background" />

        <Container size="narrow" className="relative z-10 flex flex-col gap-6">
          <Link
            href="/"
            className="inline-flex min-h-11 w-fit items-center gap-2 text-sm font-bold text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeftIcon className="size-4" />
            Back to home
          </Link>
          <Eyebrow>
            {CATEGORY_LABEL[post.category] ?? 'News'}
            {date && <> · {date}</>}
          </Eyebrow>
          <Heading size="display" as="h1" className="max-w-[18ch] lg:text-7xl">
            {post.title}
          </Heading>
          {post.description && (
            <Text variant="lead" className="max-w-[56ch]">
              {post.description}
            </Text>
          )}
          {post.author && (
            <div className="flex items-center gap-3">
              {post.author.imageUrl && (
                <Image
                  src={post.author.imageUrl}
                  alt=""
                  width={40}
                  height={40}
                  unoptimized
                  className="size-10 rounded-full object-cover"
                />
              )}
              <Text variant="small">
                By{' '}
                {post.author.linkedin ? (
                  <a
                    href={post.author.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-foreground hover:text-primary"
                  >
                    {post.author.name}
                  </a>
                ) : (
                  <span className="font-bold text-foreground">{post.author.name}</span>
                )}
              </Text>
            </div>
          )}
        </Container>
      </header>

      <Container size="narrow" className="pb-24 md:pb-32">
        <PostBody body={post.body} />
      </Container>
    </article>
  );
}
