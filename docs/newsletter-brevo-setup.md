# Newsletter sign-up (Brevo)

`/newsletter` signs people up for the "TLDR: START Munich" newsletter as a Brevo double opt-in:
Brevo sends a confirmation email and adds the address to the list once the link in it is clicked.

## Setup

1. **List:** in Brevo, Contacts → Lists, create the list the newsletter goes to. Its number is
   `BREVO_NEWSLETTER_LIST_ID`.
2. **Confirmation email:** an **active** Brevo template tagged `optin` whose button links to
   `{{ doubleoptin }}`. Its number is `BREVO_NEWSLETTER_DOI_TEMPLATE_ID`. Brevo rejects sign-ups
   while the template is inactive.
3. **API key:** Brevo → SMTP & API → API keys. It is `BREVO_API_KEY`, server-only.
4. Add the three variables on Vercel and redeploy. The captcha reuses the waitlist's Turnstile keys
   (see [`waitlist-nocodb-setup.md`](waitlist-nocodb-setup.md)).

If Brevo restricts API keys to authorised IP addresses, turn that off for this key: Vercel's
addresses change.

## Invite links

Link to `/newsletter?signup=<email>` to open the page with the address filled in. In a Brevo
campaign that is:

```
https://www.startmunich.de/newsletter?signup={{ contact.EMAIL }}
```

The visitor still presses Subscribe. The link alone never signs anyone up, because mail scanners
open every link in an email. `instrumentation-client.ts` removes the address from the URL before
PostHog starts, so it doesn't end up in analytics.
