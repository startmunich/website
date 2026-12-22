import type * as React from 'react';

import { SelectTrigger as UiSelectTrigger } from '@/components/ui/select';
import { cn } from '@/lib/utils';

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectValue,
} from '@/components/ui/select';

/** The START Munich UI `SelectTrigger` at the site's control size (44px, matching `Input`). */
function SelectTrigger({ className, ...props }: React.ComponentProps<typeof UiSelectTrigger>) {
  return (
    <UiSelectTrigger
      className={cn('pr-3 pl-4 data-[size=default]:h-11 data-[size=sm]:h-9', className)}
      {...props}
    />
  );
}

export { SelectTrigger };
