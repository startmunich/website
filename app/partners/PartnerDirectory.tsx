'use client';

import { SearchIcon } from 'lucide-react';
import { useState } from 'react';

import { LogoImage } from '@/components/site/logo-image';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import { Input } from '@/components/ui/input';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import type { Partner } from '@/lib/types';
import { cn } from '@/lib/utils';

export interface PartnerCategory {
  /** Upper-case key from the CMS, e.g. "VENTURE CAPITAL". */
  key: string;
  /** Sentence case: "Venture capital". */
  label: string;
  partners: Partner[];
}

/** The last logo stretches over its row's empty cells (2 columns, 3 from sm, 6 from lg). */
const SM_REST = ['', 'sm:col-span-3', 'sm:col-span-2'] as const;
const LG_REST = [
  '',
  'lg:col-span-6',
  'lg:col-span-5',
  'lg:col-span-4',
  'lg:col-span-3',
  'lg:col-span-2',
] as const;
function fillRow(index: number, count: number) {
  if (index !== count - 1) return undefined;
  return cn(
    count % 2 === 1 && 'col-span-2',
    SM_REST[count % 3],
    count % 3 === 0 && 'sm:col-span-1',
    LG_REST[count % 6],
    count % 6 === 0 && 'lg:col-span-1',
  );
}

/**
 * Partners grouped by category in ruled logo grids, with a category filter and a name search.
 * Server-rendered data; only the filtering runs here.
 */
export function PartnerDirectory({ categories }: { categories: PartnerCategory[] }) {
  const [active, setActive] = useState('ALL');
  const [query, setQuery] = useState('');
  const needle = query.trim().toLowerCase();

  const visible = categories
    .filter((category) => active === 'ALL' || category.key === active)
    .map((category) => ({
      ...category,
      partners: category.partners.filter(
        (partner) => !needle || partner.name.toLowerCase().includes(needle),
      ),
    }))
    .filter((category) => category.partners.length > 0);

  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <ToggleGroup
          aria-label="Filter by category"
          value={[active]}
          onValueChange={(value) => setActive(value[0] ?? 'ALL')}
          className="-mx-(--page-margin) w-auto max-w-none overflow-x-auto px-(--page-margin) lg:mx-0 lg:px-0"
        >
          <ToggleGroupItem value="ALL" className="rounded-full px-3">
            All
          </ToggleGroupItem>
          {categories.map((category) => (
            <ToggleGroupItem key={category.key} value={category.key} className="rounded-full px-3">
              {category.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <div className="relative lg:w-64">
          <SearchIcon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search partners"
            aria-label="Search partners"
            className="rounded-full pl-9"
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <Empty className="border py-16" aria-live="polite">
          <EmptyHeader>
            <EmptyTitle>No partners match</EmptyTitle>
            <EmptyDescription>Try another category or a shorter search.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        visible.map((category) => (
          <section
            key={category.key}
            aria-labelledby={`partners-${category.key}`}
            className="flex flex-col gap-4"
          >
            <h3
              id={`partners-${category.key}`}
              className="flex items-baseline gap-2 text-heading-20 text-foreground"
            >
              {category.label}
              <span className="text-label-14 text-muted-foreground tabular-nums">
                {category.partners.length}
              </span>
            </h3>
            <ul className="grid-ruled grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
              {category.partners.map((partner, index) => (
                <li
                  key={partner.id}
                  className={cn(
                    'flex flex-col items-center justify-center gap-3 px-4 py-6',
                    fillRow(index, category.partners.length),
                  )}
                >
                  <LogoImage
                    src={partner.logoUrl}
                    name={partner.name}
                    alt={`${partner.name} logo`}
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                    className="h-14 w-full max-w-40"
                  />
                  <span className="text-center text-label-13 text-muted-foreground">
                    {partner.name}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
