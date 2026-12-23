'use client';

import { useEffect, useState } from 'react';

import { Stat, StatGroup } from '@/components/ui/stat';

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Time left until `closesAt`, ticking every second. Renders dashes until mounted so the server
 * and client markup agree, and a closed note once the window has passed.
 */
export function Countdown({ closesAt }: { closesAt: number }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  if (now !== null && now >= closesAt) {
    return (
      <p className="text-copy-16 text-muted-foreground" role="status">
        Applications for this round have closed.
      </p>
    );
  }

  const diff = now === null ? null : Math.max(0, closesAt - now);
  const units = [
    { label: 'Days', value: diff === null ? null : Math.floor(diff / 86_400_000) },
    { label: 'Hours', value: diff === null ? null : Math.floor(diff / 3_600_000) % 24 },
    { label: 'Minutes', value: diff === null ? null : Math.floor(diff / 60_000) % 60 },
    { label: 'Seconds', value: diff === null ? null : Math.floor(diff / 1000) % 60 },
  ];

  return (
    <div className="flex flex-col gap-4">
      <p className="text-label-14 text-muted-foreground">Applications close in</p>
      <StatGroup className="grid-cols-2 *:p-4 sm:grid-cols-4 md:*:p-6" aria-live="off">
        {units.map((unit) => (
          <Stat
            key={unit.label}
            size="lg"
            label={unit.label}
            value={unit.value === null ? '--' : pad(unit.value)}
          />
        ))}
      </StatGroup>
    </div>
  );
}
