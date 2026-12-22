import { cva, type VariantProps } from 'class-variance-authority';
import Link from 'next/link';
import type * as React from 'react';

import { Button as UiButton, buttonVariants as uiButtonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/**
 * The website's button: the START Munich UI `Button` (`components/ui/button`) with
 * the site's marketing sizes (44px default), bold labels and brand variants
 * (`inverse`, `soft`, `shape="pill"`). Every site variant sets its own
 * background, text and hover colour, so it fully overrides the base `default`
 * variant it is layered on.
 */
const siteButtonVariants = cva(
  'font-bold duration-200 aria-disabled:pointer-events-none aria-disabled:opacity-50',
  {
    variants: {
      variant: {
        /** The one call to action per view. */
        default: 'bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-glow',
        /** High-contrast inverse, for chrome that sits on photography (nav, hero). */
        inverse: 'bg-foreground text-background hover:bg-primary hover:text-primary-foreground',
        /** Quiet secondary action on a card or section. */
        outline:
          'border-border bg-card text-foreground hover:border-primary/50 hover:bg-accent aria-expanded:bg-accent',
        /** Secondary action that should still read as on-brand. */
        soft: 'border-primary/30 bg-primary/10 text-primary hover:border-primary/60 hover:bg-primary/20',
        ghost: 'bg-transparent text-foreground hover:bg-accent aria-expanded:bg-accent',
        link: 'h-auto! bg-transparent px-0! text-primary underline-offset-4 hover:bg-transparent hover:underline',
        destructive: 'bg-destructive/15 text-destructive hover:bg-destructive/25',
      },
      size: {
        sm: 'h-9 gap-1.5 px-4 text-sm',
        default: 'h-11 gap-2 px-6 text-sm',
        lg: 'h-13 gap-2.5 px-8 text-base',
        icon: 'size-11',
        'icon-sm': 'size-9',
        'icon-lg': 'size-13',
      },
      shape: {
        default: '',
        pill: 'rounded-full',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
      shape: 'default',
    },
  },
);

type SiteButtonVariants = VariantProps<typeof siteButtonVariants>;

function baseSize(size: SiteButtonVariants['size']) {
  return size?.startsWith('icon') ? 'icon' : 'default';
}

/** Class names for an element that should look like a site button. */
function buttonVariants({
  variant,
  size,
  shape,
  className,
}: SiteButtonVariants & { className?: string } = {}) {
  return cn(
    uiButtonVariants({ variant: 'default', size: baseSize(size) }),
    siteButtonVariants({ variant, size, shape }),
    className,
  );
}

type ButtonProps = Omit<React.ComponentProps<typeof UiButton>, 'variant' | 'size'> &
  SiteButtonVariants;

/**
 * Renders a `<button>`. For navigation use `ButtonLink` (or `buttonVariants()` on a
 * `<Link>`/`<a>`): rendering a link through `Button` gives it `role="button"`.
 */
function Button({ className, variant, size, shape, ...props }: ButtonProps) {
  return (
    <UiButton
      variant="default"
      size={baseSize(size)}
      className={cn(siteButtonVariants({ variant, size, shape }), className)}
      {...props}
    />
  );
}

type ButtonLinkProps = Omit<React.ComponentProps<typeof Link>, 'href'> &
  SiteButtonVariants & {
    href: string;
    /** Opens in a new tab with `rel="noopener noreferrer"`. Inferred for absolute URLs. */
    external?: boolean;
  };

/** A link that looks like a button. Internal hrefs use `next/link`; absolute ones open a new tab. */
function ButtonLink({
  className,
  variant,
  size,
  shape,
  href,
  external = /^https?:\/\//.test(href),
  ...props
}: ButtonLinkProps) {
  const classes = buttonVariants({ variant, size, shape, className });
  if (external) {
    return (
      <a
        data-slot="button"
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={classes}
        {...(props as React.ComponentProps<'a'>)}
      />
    );
  }
  return <Link data-slot="button" href={href} className={classes} {...props} />;
}

export { Button, ButtonLink, buttonVariants };
export type { ButtonLinkProps, ButtonProps };
