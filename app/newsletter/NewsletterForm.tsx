'use client';

import Link from 'next/link';
import Script from 'next/script';
import posthog from 'posthog-js';
import { type FormEvent, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

/** Email + Turnstile captcha, posting to /api/newsletter (Brevo double opt-in). */
export function NewsletterForm({ invitedEmail }: { invitedEmail: string }) {
  const [email, setEmail] = useState(invitedEmail);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState<string | null>(null);

  const fail = (text: string) => {
    setStatus('error');
    setMessage(text);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === 'submitting') return;
    const turnstileToken = new FormData(e.currentTarget).get('cf-turnstile-response');
    if (typeof turnstileToken !== 'string' || !turnstileToken) {
      fail('Please complete the captcha challenge.');
      return;
    }
    setStatus('submitting');
    setMessage(null);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, turnstileToken }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        fail(data?.error || 'Something went wrong. Please try again.');
        window.turnstile?.reset();
        return;
      }
      posthog.capture('newsletter_signup', { from_invite: Boolean(invitedEmail) });
      setStatus('success');
      setMessage(
        `Almost there: we sent a link to ${email}. Click it to confirm your subscription.`,
      );
    } catch {
      fail('Something went wrong. Please try again.');
      window.turnstile?.reset();
    }
  };

  const disabled = status === 'submitting' || status === 'success';

  return (
    <div className="mt-2 flex w-full max-w-2xl flex-col gap-3">
      <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
        <Field className="flex-col gap-2 sm:flex-row">
          <FieldLabel htmlFor="newsletter-email" className="sr-only">
            Email address
          </FieldLabel>
          <Input
            id="newsletter-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={disabled}
            placeholder="Email address"
            className="h-12 bg-foreground px-4 text-background placeholder:text-background/60 sm:flex-1 dark:bg-foreground dark:disabled:bg-foreground"
          />
          <Button
            type="submit"
            disabled={disabled}
            className="h-12 w-full px-8 text-base font-bold uppercase sm:w-auto"
          >
            {status === 'submitting'
              ? 'Submitting...'
              : status === 'success'
                ? 'Check your inbox'
                : '> Subscribe'}
          </Button>
        </Field>
        {TURNSTILE_SITE_KEY && status !== 'success' && (
          <div className="cf-turnstile" data-sitekey={TURNSTILE_SITE_KEY} data-theme="dark" />
        )}
      </form>
      {message && (
        <p
          className={cn(
            'text-base wrap-break-word',
            status === 'success' ? 'text-success' : 'text-destructive',
          )}
          role={status === 'error' ? 'alert' : 'status'}
        >
          {message}
        </p>
      )}
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        By subscribing you agree to get our monthly newsletter by email. You can unsubscribe at any
        time. More in our{' '}
        <Link href="/privacy-policy" className="underline underline-offset-4 hover:text-foreground">
          privacy policy
        </Link>
        .
      </p>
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
