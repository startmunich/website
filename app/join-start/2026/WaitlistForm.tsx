'use client';

import Script from 'next/script';
import { useTheme } from 'next-themes';
import posthog from 'posthog-js';
import { type FormEvent, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

declare global {
  interface Window {
    turnstile?: {
      reset: (widgetIdOrContainer?: string | HTMLElement) => void;
    };
  }
}

/** Email + Turnstile captcha, posting to /api/waitlist (NocoDB, see AGENTS.md). */
export function WaitlistForm() {
  const { resolvedTheme } = useTheme();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === 'submitting') return;
    const formData = new FormData(e.currentTarget);
    const turnstileToken = formData.get('cf-turnstile-response');
    if (typeof turnstileToken !== 'string' || !turnstileToken) {
      setStatus('error');
      setMessage('Please complete the captcha challenge.');
      return;
    }
    setStatus('submitting');
    setMessage(null);
    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, turnstileToken }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus('error');
        setMessage(data?.error || 'Something went wrong. Please try again.');
        window.turnstile?.reset();
        return;
      }
      posthog.capture('waitlist_signup', { location: 'join_start_2026_closed' });
      setStatus('success');
      setMessage(
        data?.alreadyOnList
          ? "You're already on the list. We'll be in touch when applications reopen."
          : "You're on the list. We'll be in touch when applications reopen.",
      );
      setEmail('');
    } catch {
      setStatus('error');
      setMessage('Something went wrong. Please try again.');
      window.turnstile?.reset();
    }
  };

  const disabled = status === 'submitting' || status === 'success';

  return (
    <div className="flex w-full flex-col gap-4">
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <Field>
          <FieldLabel htmlFor="waitlist-email">Email address</FieldLabel>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              id="waitlist-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={disabled}
              placeholder="you@example.com"
              className="h-10 flex-1"
            />
            <Button type="submit" size="xl" disabled={disabled}>
              {status === 'submitting'
                ? 'Joining…'
                : status === 'success'
                  ? "You're on the list"
                  : 'Join the waitlist'}
            </Button>
          </div>
          <FieldDescription>We only use it to tell you when applications open.</FieldDescription>
        </Field>
        {TURNSTILE_SITE_KEY && (
          <div
            className="cf-turnstile"
            data-sitekey={TURNSTILE_SITE_KEY}
            data-theme={resolvedTheme === 'light' ? 'light' : 'dark'}
          />
        )}
      </form>
      {message && (
        <p
          className={cn('text-copy-14', status === 'success' ? 'text-success' : 'text-destructive')}
          role={status === 'error' ? 'alert' : 'status'}
        >
          {message}
        </p>
      )}
      {TURNSTILE_SITE_KEY && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js"
          strategy="afterInteractive"
          async
          defer
        />
      )}
    </div>
  );
}
