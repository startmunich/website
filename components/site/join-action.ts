import { applicationsOpen } from '@/lib/applications';

/**
 * The page's one pink action for joining: "Apply now" while the application
 * window is open, "Join the waitlist" otherwise. Read at request time, so a
 * page flips with the window without a deploy.
 */
export function joinAction(now = Date.now()): { label: string; href: string } {
  return applicationsOpen(now)
    ? { label: 'Apply now', href: '/join-start/2026' }
    : { label: 'Join the waitlist', href: '/apply' };
}
