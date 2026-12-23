import 'server-only';

import { getMemberStories } from '@/lib/sanityContent';
import type { MemberStory } from '@/lib/types';

/**
 * Alumni quotes from the old site, with each person's photo from START's own
 * sources (`public/`). They come first; stories added in Sanity (`memberStory`)
 * follow. A story without a portrait shows the person's initials, never a stock
 * photo: real headshots go into the Sanity `memberStory.portrait` field.
 */
const CURATED_STORIES: MemberStory[] = [
  {
    id: 'felix-haas',
    name: 'Felix Haas',
    role: 'Founder & Investor, IDnow and Bits & Pretzels',
    quote:
      'At START Munich, I laid the foundation for my current network. From this starting point, I built several companies, invested in more than 80 start-ups and helped set up Bits & Pretzels.',
    // The same photo as on /about-us (advisory board).
    portraitUrl: '/aboutUs/AdvBoard/Felix.png',
  },
  {
    id: 'elisabeth-goebel',
    name: 'Elisabeth Goebel',
    role: 'Early Operator, ZeitAI and CDTM',
    quote:
      'START is where things actually happen. I co-founded ISAR Unfiltered, met people who think and move the way I do, and built a network that directly led me to where I am today: Early Operator at a YC-backed AI startup.',
    portraitUrl: '/memberJourney/alumni/Elisa-opt.png',
  },
  {
    id: 'joshua-cornelius',
    name: 'Joshua Cornelius',
    role: 'Co-Founder, Freeletics and CDTM',
    quote:
      'Before we founded Freeletics, START Munich - in addition to CDTM - gave my co-founder and me the ideal opportunity to make first contacts in the Munich startup scene.',
    portraitUrl: '/memberJourney/alumni/JoshuaCornelius-opt.png',
  },
];

/** Every member story for the site: the curated alumni first, then Sanity's (deduplicated by name). */
export async function getAllMemberStories(): Promise<MemberStory[]> {
  const cms = await getMemberStories();
  const curated = new Set(CURATED_STORIES.map((story) => story.name));
  return [...CURATED_STORIES, ...cms.filter((story) => !curated.has(story.name))];
}
