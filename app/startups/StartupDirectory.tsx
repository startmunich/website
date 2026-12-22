'use client';

import { ChevronDownIcon, LayoutGridIcon, ListIcon, SearchIcon, XIcon } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';

import { LogoImage } from '@/components/site/logo-image';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import { Input } from '@/components/ui/input';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import type { Company } from '@/lib/types';

import StartupCard, { trackStartupClick } from './StartupCard';

const PAGE_SIZE = 12;

type View = 'grid' | 'list';

/**
 * The searchable directory: category and year filters, a search over names and founders, a
 * grid/list toggle and "show more". The companies arrive server-rendered; only filtering runs here.
 */
export function StartupDirectory({ companies }: { companies: Company[] }) {
  const [category, setCategory] = useState('all');
  const [year, setYear] = useState('all');
  const [query, setQuery] = useState('');
  const [view, setView] = useState<View>('grid');
  const [visible, setVisible] = useState(PAGE_SIZE);

  const categories = useMemo(
    () => Array.from(new Set(companies.flatMap((company) => company.category))).sort(),
    [companies],
  );
  const years = useMemo(
    () =>
      Array.from(new Set(companies.map((company) => String(company.foundingYear))))
        .filter(Boolean)
        .sort()
        .reverse(),
    [companies],
  );

  const needle = query.trim().toLowerCase();
  const filtered = companies.filter(
    (company) =>
      (category === 'all' ||
        company.category.some((cat) => cat.toLowerCase().includes(category.toLowerCase()))) &&
      (year === 'all' || String(company.foundingYear) === year) &&
      (!needle ||
        company.name.toLowerCase().includes(needle) ||
        company.founders.some((founder) => founder.name.toLowerCase().includes(needle))),
  );
  const shown = filtered.slice(0, visible);
  const filtering = category !== 'all' || year !== 'all' || needle !== '';

  const update = (apply: () => void) => {
    apply();
    setVisible(PAGE_SIZE);
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative lg:w-72">
          <SearchIcon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={query}
            onChange={(event) => update(() => setQuery(event.target.value))}
            placeholder="Search startups or founders"
            aria-label="Search startups or founders"
            className="rounded-full pl-9"
          />
        </div>
        <div className="grid grid-cols-2 gap-3 lg:flex">
          <NativeSelect
            aria-label="Category"
            value={category}
            onChange={(event) => update(() => setCategory(event.target.value))}
            className="w-full lg:w-48"
          >
            <NativeSelectOption value="all">All categories</NativeSelectOption>
            {categories.map((cat) => (
              <NativeSelectOption key={cat} value={cat}>
                {cat}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <NativeSelect
            aria-label="Founding year"
            value={year}
            onChange={(event) => update(() => setYear(event.target.value))}
            className="w-full lg:w-36"
          >
            <NativeSelectOption value="all">All years</NativeSelectOption>
            {years.map((value) => (
              <NativeSelectOption key={value} value={value}>
                {value}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        {filtering && (
          <Button
            variant="ghost"
            onClick={() =>
              update(() => {
                setCategory('all');
                setYear('all');
                setQuery('');
              })
            }
            className="self-start lg:self-auto"
          >
            <XIcon data-icon="inline-start" />
            Clear filters
          </Button>
        )}
        <div className="flex items-center justify-between gap-4 lg:ml-auto">
          <p className="text-label-14 text-muted-foreground tabular-nums" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? 'startup' : 'startups'}
          </p>
          <ToggleGroup
            aria-label="View"
            variant="outline"
            spacing={0}
            value={[view]}
            onValueChange={(value) => value[0] && setView(value[0] as View)}
          >
            <ToggleGroupItem value="grid" aria-label="Grid view">
              <LayoutGridIcon />
            </ToggleGroupItem>
            <ToggleGroupItem value="list" aria-label="List view">
              <ListIcon />
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Empty className="border py-16">
          <EmptyHeader>
            <EmptyTitle>No startups match</EmptyTitle>
            <EmptyDescription>Try another category or a shorter search.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : view === 'grid' ? (
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((company) => (
            <li key={company.id}>
              <StartupCard company={company} />
            </li>
          ))}
        </ul>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Startup</TableHead>
              <TableHead className="hidden md:table-cell">Category</TableHead>
              <TableHead className="hidden sm:table-cell">Founded</TableHead>
              <TableHead className="hidden lg:table-cell">Founders</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map((company) => (
              <TableRow key={company.id} className="relative">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-surface-subtle p-1.5 shadow-border">
                      <LogoImage
                        src={company.logoUrl}
                        name={company.name}
                        alt={`${company.name} logo`}
                        className="max-h-full w-auto max-w-full"
                        fallbackClassName="text-label-12"
                      />
                    </span>
                    <Link
                      href={`/startup-details/${company.id}`}
                      prefetch={false}
                      onClick={() => trackStartupClick(company)}
                      className="text-label-14 font-medium text-foreground outline-none after:absolute after:inset-0 hover:underline focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
                    >
                      {company.name}
                    </Link>
                    {company.isMTZ && <Badge variant="outline">MTZ</Badge>}
                  </div>
                </TableCell>
                <TableCell className="hidden text-muted-foreground md:table-cell">
                  {company.category.slice(0, 2).join(', ')}
                </TableCell>
                <TableCell className="hidden text-muted-foreground tabular-nums sm:table-cell">
                  {company.foundingYear}
                </TableCell>
                <TableCell className="hidden max-w-64 truncate text-muted-foreground lg:table-cell">
                  {company.founders.map((founder) => founder.name).join(', ')}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {filtered.length > visible && (
        <Button
          variant="outline"
          size="xl"
          className="self-center rounded-full"
          onClick={() => setVisible((count) => count + PAGE_SIZE)}
        >
          Show {Math.min(filtered.length - visible, PAGE_SIZE)} more
          <ChevronDownIcon data-icon="inline-end" />
        </Button>
      )}
    </div>
  );
}
