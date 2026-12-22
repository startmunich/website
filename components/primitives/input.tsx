import type * as React from 'react';

import { Input as UiInput } from '@/components/ui/input';
import { cn } from '@/lib/utils';

/**
 * The START Munich UI `Input` at the site's control size (44px, opaque card fill).
 * The site is always dark, so a caller that changes the fill must set the `dark:`
 * variant too (`bg-foreground dark:bg-foreground`): the base Input's own fill is a
 * `dark:` class.
 */
function Input({ className, ...props }: React.ComponentProps<typeof UiInput>) {
  return (
    <UiInput
      className={cn(
        'h-11 bg-card px-4 py-2 text-foreground file:h-7 file:font-semibold focus-visible:ring-ring/40 aria-invalid:ring-destructive/30 dark:bg-card',
        className,
      )}
      {...props}
    />
  );
}

export { Input };
