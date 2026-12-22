import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

import { initials } from './initials';

type PersonAvatarProps = Omit<React.ComponentProps<typeof Avatar>, 'children'> & {
  name: string;
  /** A real photo of this person. Without one the avatar shows their initials, never a stock image. */
  src?: string;
};

/** A person's round portrait, or their initials on a quiet fill: the one avatar for people site-wide. */
export function PersonAvatar({ name, src, className, ...props }: PersonAvatarProps) {
  return (
    <Avatar className={cn(className)} {...props}>
      {src && <AvatarImage src={src} alt="" className="object-cover" />}
      <AvatarFallback>{initials(name)}</AvatarFallback>
    </Avatar>
  );
}
