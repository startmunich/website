'use client';

import { ArrowUpRightIcon } from 'lucide-react';
import posthog from 'posthog-js';

import { LinkedInIcon } from '@/components/site/brand-icons';
import { buttonVariants } from '@/components/ui/button';
import type { Company } from '@/lib/types';
import { cn } from '@/lib/utils';

import { websiteUrl } from './website';

const pill = cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'rounded-full text-foreground');

/** Website and LinkedIn as outlined pills; the website click is tracked as before. */
export function StartupLinks({ company }: { company: Company }) {
  if (!company.website && !company.companyLinkedin) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {company.website && (
        <a
          href={websiteUrl(company.website)}
          target="_blank"
          rel="noreferrer"
          className={pill}
          onClick={() =>
            posthog.capture('startup_website_clicked', {
              startup_id: company.id,
              startup_name: company.name,
              website: company.website,
            })
          }
        >
          Website
          <ArrowUpRightIcon data-icon="inline-end" />
        </a>
      )}
      {company.companyLinkedin && (
        <a href={company.companyLinkedin} target="_blank" rel="noreferrer" className={pill}>
          <LinkedInIcon data-icon="inline-start" className="size-4" />
          LinkedIn
        </a>
      )}
    </div>
  );
}
