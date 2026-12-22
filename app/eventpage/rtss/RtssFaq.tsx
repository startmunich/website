import { Faq } from '@/components/blocks/faq';
import { trackClick } from '@/lib/analytics';

import { faqs, rtssConfig } from './rtss-data';

/** FAQ answers link to tickets; count those with the CTAs. */
function faqLinkEvent(href: string) {
  if (href === rtssConfig.ticketUrl) {
    return trackClick('ticket_cta_clicked', { page: 'rtss', location: 'faq' });
  }
  return {};
}

export default function RtssFaq() {
  return (
    <Faq
      id="questions"
      className="scroll-mt-16 border-t"
      title="Questions and answers"
      description="From pitching to joining us, here is what you might be wondering."
      items={faqs.map((faq) => ({
        question: faq.question,
        answer: (
          <>
            <p>{faq.answer}</p>
            {faq.links && (
              <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
                {faq.links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    {...faqLinkEvent(link.href)}
                    className="rounded-sm font-medium text-foreground underline underline-offset-4 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                  >
                    {link.label}
                  </a>
                ))}
              </p>
            )}
          </>
        ),
      }))}
    />
  );
}
