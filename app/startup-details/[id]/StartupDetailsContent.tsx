import { ArticleLayout } from '@/components/blocks/article-layout';
import { CtaBand } from '@/components/blocks/cta-band';
import { BackLink } from '@/components/site/back-link';
import { LogoImage } from '@/components/site/logo-image';
import { PersonAvatar } from '@/components/site/person-avatar';
import { applicationsOpen } from '@/lib/applications';
import type { Company } from '@/lib/types';

import { StartupLinks } from './StartupLinks';
import { websiteUrl } from './website';

function formatUpdated(value?: string) {
  if (!value) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return `Updated ${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`;
}

/** The profile as Markdown, for the layout's "Copy page" (agents and notes). */
function toMarkdown(company: Company, facts: Array<[string, string]>) {
  return [
    `# ${company.name}`,
    company.summary,
    facts.map(([label, value]) => `- ${label}: ${value}`).join('\n'),
    company.website ? `Website: ${websiteUrl(company.website)}` : '',
    company.description ? `## About\n\n${company.description}` : '',
    company.founders.length > 0
      ? `## Founders\n\n${company.founders
          .map((founder) => `- ${founder.name}${founder.role ? `, ${founder.role}` : ''}`)
          .join('\n')}`
      : '',
    `Source: https://www.startmunich.de/startup-details/${company.id}`,
  ]
    .filter(Boolean)
    .join('\n\n');
}

/**
 * `/startup-details/[id]` on the article layout: breadcrumb, name, logo and summary with the
 * company's links, a ruled fact box, the description and the founders. "Copy page" in the aside
 * copies the profile as Markdown.
 */
export default function StartupDetailsContent({ company }: { company: Company }) {
  const programmes =
    company.supportingPrograms
      ?.split(',')
      .map((programme) => programme.trim())
      .filter(Boolean) ?? [];

  const facts: Array<[string, string]> = [
    ['Founded', String(company.foundingYear ?? '')],
    ['Category', company.category.join(', ')],
    ['Programmes', programmes.join(', ')],
    ['Location', company.isMTZ ? 'MTZ, Munich' : ''],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]));

  const open = applicationsOpen();

  return (
    <>
      <div className="page-container grid-page pt-12 md:pt-16">
        <BackLink href="/startups" label="startups" className="col-span-full lg:col-start-3" />
      </div>
      <ArticleLayout
        // The back link above replaces the block's breadcrumb (which takes no icon), so the
        // article starts closer to it.
        className="[&>div:first-child]:pt-8 md:[&>div:first-child]:pt-10"
        title={company.name}
        date={formatUpdated(company.lastUpdated)}
        markdown={toMarkdown(company, facts)}
        byline={
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-4">
              <span className="flex size-16 shrink-0 items-center justify-center rounded-lg bg-surface-subtle p-2 shadow-border">
                <LogoImage
                  src={company.logoUrl}
                  name={company.name}
                  alt={`${company.name} logo`}
                  loading="eager"
                  className="max-h-full w-auto max-w-full"
                  fallbackClassName="text-label-13"
                />
              </span>
              {company.summary && <p className="text-copy-18 text-foreground">{company.summary}</p>}
            </div>
            <StartupLinks company={company} />
          </div>
        }
        footer={
          <CtaBand
            title="Build the next one with us"
            description="Join START Munich and start your company with founders who have done it before."
            actions={[
              open
                ? { label: 'Apply now', href: '/join-start/2026' }
                : { label: 'Join the waitlist', href: '/apply' },
              { label: 'All startups', href: '/startups' },
            ]}
          />
        }
      >
        {facts.length > 0 && (
          <dl className="not-prose grid-ruled grid-cols-2 overflow-hidden rounded-lg text-copy-14">
            {facts.map(([label, value]) => (
              <div key={label} className="flex flex-col gap-1 p-4">
                <dt className="text-label-13 text-muted-foreground">{label}</dt>
                <dd className="text-label-14 text-foreground">{value}</dd>
              </div>
            ))}
          </dl>
        )}

        {company.description && (
          <>
            <h2>About</h2>
            <p>{company.description}</p>
          </>
        )}

        {company.founders.length > 0 && (
          <>
            <h2>{company.founders.length > 1 ? 'Founders' : 'Founder'}</h2>
            <div className="not-prose mt-6 grid gap-4 sm:grid-cols-2">
              {company.founders.map((founder) => (
                <div key={founder.name} className="flex items-center gap-4">
                  <PersonAvatar
                    name={founder.name}
                    src={founder.imageUrl}
                    size="lg"
                    className="size-14"
                  />
                  <div className="flex min-w-0 flex-col">
                    <span className="text-label-16 font-medium">
                      {founder.linkedinUrl ? (
                        <a
                          href={founder.linkedinUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-link underline underline-offset-4"
                        >
                          {founder.name}
                          <span className="sr-only"> on LinkedIn (opens in a new tab)</span>
                        </a>
                      ) : (
                        founder.name
                      )}
                    </span>
                    <span className="text-copy-14 text-muted-foreground">
                      {[founder.role, founder.batch && `Batch ${founder.batch}`]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </ArticleLayout>
    </>
  );
}
