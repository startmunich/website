import { Spinner } from '@/components/ui/spinner';

// `data-testid` lets the e2e suite wait until the page has replaced this fallback
// (`tests/e2e/support.ts`).
export default function Loading() {
  return (
    <div
      role="status"
      data-testid="route-loading"
      className="flex min-h-svh items-center justify-center"
    >
      <Spinner className="size-6 text-muted-foreground" />
      <span className="sr-only">Loading</span>
    </div>
  );
}
