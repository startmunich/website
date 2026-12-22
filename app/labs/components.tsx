import { buttonVariants } from '@/components/ui/button';
import { trackClick } from '@/lib/analytics';
import { cn } from '@/lib/utils';

import { APPLY_URL } from './data';

/**
 * The application link (Tally). Pink (`default`) where it is the view's one
 * action; the sticky top bar uses `contrast` so it never competes with it.
 */
export function ApplyLink({
  location,
  variant = 'default',
  size = 'xl',
  children = 'Apply now',
  className,
}: {
  location: 'header' | 'hero' | 'finale';
  variant?: 'default' | 'contrast';
  size?: 'default' | 'xl';
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <a
      href={APPLY_URL}
      {...trackClick('apply_cta_clicked', { page: 'labs', location })}
      className={cn(buttonVariants({ variant, size }), 'rounded-full', className)}
    >
      {children}
    </a>
  );
}

/**
 * The Labs section label: a short code-comment tag (`// The format`), the one
 * place the sub-brand speaks in Geist Mono.
 */
export function LabsLabel({ children }: { children: string }) {
  return <span className="font-mono">{`// ${children}`}</span>;
}
