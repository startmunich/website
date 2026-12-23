import { CtaBand } from '@/components/blocks/cta-band';
import { HeroCentered } from '@/components/blocks/hero-centered';
import { EmbedHeightReporter } from '@/components/site/embed-height-reporter';
import { joinAction } from '@/components/site/join-action';
import { LogoImage } from '@/components/site/logo-image';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import { Section } from '@/components/ui/section';
import { spanRest } from '@/lib/grid';
import { getNetworkCompanies } from '@/lib/sanityContent';
import { cn } from '@/lib/utils';

// The logo wall's columns; the last logo spans what is left of its row.
const NETWORK_COLUMNS = { base: 2, sm: 3, lg: 4 } as const;

/**
 * Where members and alumni work, grouped by sector. Read from Sanity on the
 * server (the same `getNetworkCompanies` that `/api/member-network` serves), so
 * every logo is in the initial HTML and nothing shifts while it loads.
 */
export default async function MemberNetworkContent() {
  const companies = await getNetworkCompanies();

  // Largest sectors first.
  const groups = Object.entries(
    companies.reduce<Record<string, typeof companies>>((acc, company) => {
      (acc[company.type] ??= []).push(company);
      return acc;
    }, {}),
  ).sort(([, a], [, b]) => b.length - a.length);

  return (
    <>
      <EmbedHeightReporter />

      <HeroCentered
        title="Where our members work"
        description="The companies where START Munich members and alumni build their careers, from venture capital firms to global tech companies."
        guides
        // Light guide lines only: hide the block's corner crosses (hero-centered has no prop for it yet).
        className="[&_[data-slot=grid-guides]>span]:hidden"
      />

      <Section aria-label="Companies by sector">
        {groups.length === 0 ? (
          <Empty className="border">
            <EmptyHeader>
              <EmptyTitle>The member network is being updated</EmptyTitle>
              <EmptyDescription>Check back soon.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="flex flex-col border-t">
            {groups.map(([sector, items]) => (
              <section
                key={sector}
                aria-labelledby={`sector-${sector}`}
                className="grid-page gap-y-6 border-b py-10 md:py-12"
              >
                <div className="col-span-full flex flex-col gap-1 lg:col-span-3">
                  <h2 id={`sector-${sector}`} className="text-heading-24 text-foreground">
                    {sector}
                  </h2>
                  <p className="text-label-14 text-muted-foreground">
                    {items.length} {items.length === 1 ? 'company' : 'companies'}
                  </p>
                </div>
                <ul className="col-span-full grid grid-cols-2 pt-px pl-px sm:grid-cols-3 lg:col-span-9 lg:grid-cols-4">
                  {items.map((company, index) => (
                    <li
                      key={company.id}
                      className={cn(
                        '-mt-px -ml-px flex h-28 items-center justify-center border px-6',
                        spanRest(index, items.length, NETWORK_COLUMNS),
                      )}
                    >
                      <LogoImage
                        src={company.logoUrl}
                        name={company.name}
                        sizes="160px"
                        className="h-10 w-32 md:h-12 md:w-40"
                      />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </Section>

      <CtaBand
        className="border-t"
        title="Build your network with us"
        description="Join a community whose members and alumni work at the companies above."
        actions={[joinAction(), { label: 'Member journey', href: '/member-journey' }]}
      />
    </>
  );
}
