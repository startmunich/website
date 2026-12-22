import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { PeopleGrid } from '@/components/blocks/people-grid';
import { EmbedHeightReporter } from '@/components/site/embed-height-reporter';
import { Photo } from '@/components/site/photo';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import { Section } from '@/components/ui/section';
import { getMemberBatch } from '@/lib/members';
import { OG_IMAGES } from '@/lib/metadata';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ batch: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { batch: slug } = await params;
  // Same request as the page below, so Next's fetch memoisation serves it once.
  const batch = await getMemberBatch(slug);
  if (!batch) return {};

  const url = `https://www.startmunich.de/members/${batch.slug}`;
  const title = `${batch.name} Batch`;
  const description = `Meet the ${batch.name} batch of START Munich.`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { url, title: `${title} | START Munich`, description, images: OG_IMAGES },
  };
}

export default async function BatchDetailPage({ params }: PageProps) {
  const { batch: slug } = await params;
  const batch = await getMemberBatch(slug);
  if (!batch) notFound();

  return (
    <>
      <EmbedHeightReporter />
      <section className="page-container flex flex-col gap-10 pt-12 pb-16 md:pt-16 md:pb-24">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/members" />}>Members</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{batch.name}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <div className="flex flex-col gap-4">
          <h1 className="text-display-40 text-foreground md:text-display-56">
            {batch.name} <span className="text-muted-foreground">batch</span>
          </h1>
          {batch.members.length > 0 && (
            <p className="text-copy-18 text-muted-foreground">
              {batch.members.length} members who joined START Munich together.
            </p>
          )}
        </div>
        <Photo
          src={batch.groupImageUrl}
          alt={`${batch.name} batch group photo`}
          sizes="(max-width: 1440px) 100vw, 1400px"
          priority
          className="aspect-[4/3] md:aspect-[21/9]"
        />
      </section>

      <Section divider aria-labelledby="batch-members">
        <div className="flex flex-col gap-12">
          <h2 id="batch-members" className="text-display-32 text-foreground md:text-display-48">
            Members
          </h2>
          {batch.members.length > 0 ? (
            <PeopleGrid
              people={batch.members.map((member) => ({
                name: member.name,
                image: member.imageUrl,
                href: member.linkedinUrl,
              }))}
            />
          ) : (
            <Empty
              className="border"
              data-testid={
                batch.membersAvailable ? 'batch-members-empty' : 'batch-members-unavailable'
              }
            >
              <EmptyHeader>
                <EmptyTitle>
                  {batch.membersAvailable
                    ? 'No members listed yet'
                    : 'The member list is unavailable right now'}
                </EmptyTitle>
                <EmptyDescription>
                  {batch.membersAvailable
                    ? 'This batch has no public profiles on the members platform.'
                    : "We couldn't load this batch from the members platform. Try again in a few minutes."}
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}
        </div>
      </Section>
    </>
  );
}
