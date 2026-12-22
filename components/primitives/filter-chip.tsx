'use client';

import type * as React from 'react';

import { ToggleGroupItem } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';

/**
 * A filter chip for a START Munich UI `ToggleGroup`: an outlined pill that fills
 * with the brand colour when pressed. Use inside `<ToggleGroup size="lg">`.
 */
function FilterChip({ className, ...props }: React.ComponentProps<typeof ToggleGroupItem>) {
  return (
    <ToggleGroupItem
      className={cn(
        'rounded-full border border-input bg-transparent px-4 font-bold text-muted-foreground hover:border-foreground/50 hover:bg-transparent hover:text-foreground aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:shadow-glow',
        className,
      )}
      {...props}
    />
  );
}

export { FilterChip };
