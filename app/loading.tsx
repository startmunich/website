import { Spinner } from '@/components/ui/spinner';

export default function Loading() {
  return (
    <div role="status" className="flex min-h-[70svh] items-center justify-center">
      <Spinner className="size-6 text-muted-foreground" />
      <span className="sr-only">Loading</span>
    </div>
  );
}
