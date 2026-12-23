import { InstagramIcon, LinkedInIcon } from '@/components/site/brand-icons';
import { buttonVariants } from '@/components/ui/button';
import { siteLinks } from '@/lib/site';
import { cn } from '@/lib/utils';

const socials = [
  { label: 'LinkedIn', href: siteLinks.linkedin, Icon: LinkedInIcon },
  { label: 'Instagram', href: siteLinks.instagram, Icon: InstagramIcon },
] as const;

/** START Munich's social profiles as outlined pills ("Follow on LinkedIn"). */
export function SocialLinks({ className }: { className?: string }) {
  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      {socials.map(({ label, href, Icon }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noreferrer"
          className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'rounded-full')}
        >
          <Icon data-icon="inline-start" className="size-4" />
          {label}
        </a>
      ))}
    </div>
  );
}
