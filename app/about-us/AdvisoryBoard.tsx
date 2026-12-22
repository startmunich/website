import { ArrowUpRightIcon, HandshakeIcon } from 'lucide-react';

import { Photo } from '@/components/site/photo';
import { Section, SectionHeader } from '@/components/ui/section';
import { siteLinks } from '@/lib/site';

const advisoryBoard = [
  {
    name: 'Dr. Jennifer Kaiser-Steiner',
    role: 'Learning & Exchange Center, UnternehmerTUM',
    bio: "Dr. Jennifer Kaiser-Steiner leads the Learning & Exchange Center at UnternehmerTUM, Europe's largest entrepreneurship hub. She supports startup factories and innovation ecosystems in strengthening their professionalism by sharing best practices and establishing KPI-driven performance frameworks. Previously, she worked as a personal advisor to a member of the German Bundestag, where she contributed to legislative initiatives. Jennifer earned her doctorate in economics from the University of the Federal Armed Forces, with a research focus on corporate innovation.",
    photo: '/aboutUs/AdvBoard/Jennifer.jpg',
  },
  {
    name: 'Prof. Dr. Bettina Maisch',
    role: 'Head of Entrepreneurship Education, SCE',
    bio: 'Prof. Dr. Bettina Maisch is Head of Entrepreneurship Education and Qualification at the Strascheg Center for Entrepreneurship (SCE). Her work focuses on Entrepreneurial Life Design, Design Thinking and Innovation Management, helping individuals and organisations develop and implement new ideas. She combines academic research with hands-on, iterative approaches to (corporate) entrepreneurship and venture creation.',
    photo: '/aboutUs/AdvBoard/Maisch.jpg',
  },
  {
    name: 'Felix Haas',
    role: 'Co-founder, 10x Founders VC',
    bio: "Felix Haas is a German entrepreneur, investor and serial founder. He co-founded START Munich in 2003, the ticketing platform amiando, the identity verification company IDnow and the venture firm 10x Founders VC. He has invested in over 50 tech startups, co-hosts Germany's founders' conference Bits & Pretzels and is a founding partner of FLEX Capital.",
    photo: '/aboutUs/AdvBoard/Felix.png',
    position: 'object-center',
  },
  {
    name: 'Jean Paul Buján',
    role: 'Former Vice President',
    bio: null,
    photo: '/aboutUs/AdvBoard/JP-opt.png',
  },
  {
    name: 'Fabian Rieht',
    role: 'Former President',
    bio: null,
    photo: '/aboutUs/AdvBoard/Fabian-opt.png',
  },
];

/**
 * The advisory board: portraits in a row, then the advisors' bios in a ruled
 * grid. Static, so it renders on the server with no client JavaScript.
 *
 * Five advisors fill the five desktop columns, but leave a lone portrait in two
 * columns and a gap in three. Below `lg` the row ends on an invitation tile
 * instead, the same size as a portrait, so the grid closes without inventing a
 * person.
 */
export function AdvisoryBoard() {
  const withBio = advisoryBoard.filter((advisor) => advisor.bio);

  return (
    <Section id="advisory-board" divider>
      <div className="flex flex-col gap-12">
        <SectionHeader
          title="The advisory board"
          description="Our advisors support our long-term vision, connect us with key people in Munich's startup scene and advise us on strategic decisions."
          align="split"
        />
        <ul className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
          {advisoryBoard.map((advisor) => (
            <li key={advisor.name} className="flex flex-col gap-4">
              <Photo
                src={advisor.photo}
                alt={advisor.name}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 260px"
                className="aspect-[4/5]"
                imageClassName={advisor.position ?? 'object-top'}
              />
              <div className="flex flex-col gap-0.5">
                <span className="text-label-14 font-medium text-foreground">{advisor.name}</span>
                <span className="text-label-13 text-muted-foreground">{advisor.role}</span>
              </div>
            </li>
          ))}
          <li className="lg:hidden">
            <a
              href={siteLinks.contact}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col gap-4 rounded-lg focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <span className="flex aspect-[4/5] items-center justify-center rounded-lg bg-surface-subtle shadow-border transition-colors group-hover:bg-muted">
                <HandshakeIcon aria-hidden="true" className="size-8 text-muted-foreground" />
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="text-label-14 font-medium text-foreground">Become an advisor</span>
                <span className="flex items-center gap-1 text-label-13 text-muted-foreground group-hover:text-foreground">
                  Get in touch
                  <ArrowUpRightIcon aria-hidden="true" className="size-3.5" />
                  <span className="sr-only">(opens in a new tab)</span>
                </span>
              </span>
            </a>
          </li>
        </ul>
        <div className="grid-ruled grid-cols-1 lg:grid-cols-3">
          {withBio.map((advisor) => (
            <div key={advisor.name} className="flex flex-col gap-3 p-6 md:p-8">
              <h3 className="text-label-16 font-medium text-foreground">{advisor.name}</h3>
              <p className="max-w-[65ch] text-copy-14 text-muted-foreground">{advisor.bio}</p>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
