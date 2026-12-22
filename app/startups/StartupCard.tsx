'use client';

import Link from 'next/link';
import posthog from 'posthog-js';

import { initials } from '@/components/site/initials';
import { LogoImage } from '@/components/site/logo-image';
import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import type { Company } from '@/lib/types';
import { cn } from '@/lib/utils';

export function trackStartupClick(company: Pick<Company, 'id' | 'name' | 'category'>) {
  posthog.capture('startup_card_clicked', {
    startup_id: company.id,
    startup_name: company.name,
    category: company.category,
  });
}

/** "Fintech · AI · Founded 2021": the card's one line of metadata. */
export function startupMeta(company: Pick<Company, 'category' | 'foundingYear'>) {
  return [
    ...company.category.slice(0, 2),
    company.foundingYear && `Founded ${company.foundingYear}`,
  ]
    .filter(Boolean)
    .join(' · ');
}

interface StartupCardProps {
  company: Company;
  /** Programme label in the corner: "Featured", "YC", "EWOR". */
  badge?: string;
  /** Load the logo eagerly: the first cards on the page. */
  priority?: boolean;
  className?: string;
}

/**
 * A portfolio company as a square-cornered hairline card: the logo, monochrome, on a quiet plate;
 * name, metadata, summary and the founders' faces underneath. The name is a stretched link to the
 * detail page, so the whole card is clickable without nesting anchors.
 */
export default function StartupCard({ company, badge, priority, className }: StartupCardProps) {
  const meta = startupMeta(company);
  return (
    <article
      className={cn(
        'group relative flex h-full flex-col border bg-background transition-colors has-[a:hover]:border-border-strong',
        className,
      )}
    >
      <div className="flex h-36 items-center justify-center border-b bg-surface-subtle p-8">
        <LogoImage
          src={company.logoUrl}
          name={company.name}
          alt={`${company.name} logo`}
          loading={priority ? 'eager' : 'lazy'}
          className="max-h-14 w-auto max-w-40"
          fallbackClassName="text-heading-20"
        />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start gap-2">
          <h3 className="min-w-0 flex-1 text-heading-20 text-foreground">
            <Link
              href={`/startup-details/${company.id}`}
              prefetch={false}
              onClick={() => trackStartupClick(company)}
              className="outline-none after:absolute after:inset-0 focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
            >
              {company.name}
            </Link>
          </h3>
          {company.isMTZ && <Badge variant="outline">MTZ</Badge>}
          {badge && <Badge variant="secondary">{badge}</Badge>}
        </div>
        {meta && <p className="text-label-13 text-muted-foreground">{meta}</p>}
        {company.summary && (
          <p className="line-clamp-3 text-copy-14 text-muted-foreground">{company.summary}</p>
        )}
        {company.founders.length > 0 && (
          <div className="mt-auto flex items-center gap-3 pt-2">
            <AvatarGroup>
              {company.founders.slice(0, 4).map((founder) => (
                <Avatar key={founder.name} size="sm">
                  {founder.imageUrl && <AvatarImage src={founder.imageUrl} alt="" />}
                  <AvatarFallback>{initials(founder.name)}</AvatarFallback>
                </Avatar>
              ))}
            </AvatarGroup>
            <p className="min-w-0 truncate text-label-13 text-muted-foreground">
              {company.founders.map((founder) => founder.name).join(', ')}
            </p>
          </div>
        )}
      </div>
    </article>
  );
}
