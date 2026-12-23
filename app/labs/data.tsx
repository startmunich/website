import type { FaqItem } from '@/components/blocks/faq';

/** Static content for the START Labs MedTech Edition microsite. */

export const APPLY_URL = 'https://tally.so/r/rjdeQM';

export interface TimelineItem {
  week: string;
  tag: string;
  title: string;
  desc: string;
  details: string[];
  image: string;
}

export const timelineItems: TimelineItem[] = [
  {
    week: 'Week 01',
    tag: 'Onboarding',
    title: 'Onboarding day',
    desc: "Meet your partners. Understand the challenge firsthand. From day one, you're a founder, not just a participant.",
    details: ['Meet your team & partners', 'Deep dive into the challenge', 'Set your 8-week goals'],
    image: '/labs/images/timeline/onboarding.JPG',
  },
  {
    week: 'Week 02',
    tag: 'Experts',
    title: 'Roast session #1',
    desc: "Founders, clinicians, healthcare operators who've built in this space. Ask them anything.",
    details: ['Get brutally honest feedback', 'Meet industry founders', 'Refine your approach'],
    image: '/labs/images/timeline/roast-session-1.JPG',
  },
  {
    week: 'Week 04',
    tag: 'Midterm',
    title: 'Midterm pitch',
    desc: 'Present your progress to your partners. Pivot or persevere based on real feedback. No grades. Real consequences.',
    details: ['Present to partners', 'Get real feedback', 'Decide: pivot or persevere'],
    image: '/labs/images/timeline/midterm.JPG',
  },
  {
    week: 'Week 06',
    tag: 'Experts',
    title: 'Roast session #2',
    desc: 'Deep dive with industry experts. Get tactical advice on your biggest challenges.',
    details: ['Deep dive with experts', 'Get tactical advice', 'Fine-tune your MVP'],
    image: '/labs/images/timeline/roast-session-2.jpeg',
  },
  {
    week: 'Week 08',
    tag: 'Final',
    title: 'Final pitch',
    desc: 'Present your MVP to partners, clinicians, and a live audience. Real stakes. No safety net.',
    details: ['Present your MVP', 'Live audience + partners', 'Real stakes, no safety net'],
    image: '/labs/images/timeline/final.JPG',
  },
];

export const formatSpecs = [
  {
    number: '01',
    title: '8 weeks',
    desc: 'Not 6 months. Not a semester. 8 intense weeks to build, test, iterate, and sell.',
    stat: '56 days to prove yourself',
  },
  {
    number: '02',
    title: 'Student-run',
    desc: 'Built by students, for students. No corporate sponsors dictating direction. Just founders helping founders.',
    stat: 'No BS environment',
  },
  {
    number: '03',
    title: 'Real problems',
    desc: 'Sourced directly from hospitals, healthcare organizations, and startups. Problems that exist right now.',
    stat: 'From actual partners',
  },
  {
    number: '04',
    title: 'Your startup',
    desc: "You build it. You own it. 100% of the equity. We're not taking a cut. This is your company.",
    stat: '100% yours',
  },
];

export const criteria = {
  apply: [
    {
      title: 'Hard problems energize you.',
      text: "You don't quit when things get tough. You get obsessed.",
    },
    {
      title: 'The status quo makes you angry.',
      text: 'You see broken systems and think “I can fix this.”',
    },
    {
      title: 'You have fire. Not just interest.',
      text: "Genuine, can't-sleep-at-night passion for building things that matter.",
    },
  ],
  skip: [
    {
      title: 'Your calendar is already drowning.',
      text: 'We need 10+ hours per week of real commitment.',
    },
    { title: 'You want a cozy lecture series.', text: 'This is hands-on, messy, and real.' },
    {
      title: "You're collecting badges for your CV.",
      text: "Build something you actually care about, or don't apply.",
    },
  ],
};

export const labsFaqs: FaqItem[] = [
  {
    question: 'When can I apply?',
    answer: (
      <>
        Applications for the next edition open on{' '}
        <strong className="font-medium text-foreground">15 March 2027</strong> and close on{' '}
        <strong className="font-medium text-foreground">16 April 2027</strong>.
      </>
    ),
  },
  {
    question: 'Is this paid?',
    answer: (
      <>
        Not in salary. But you&apos;ll work on{' '}
        <strong className="font-medium text-foreground">real healthcare challenges</strong>, build a
        working MVP, get hands-on mentorship, and have a shot at your{' '}
        <strong className="font-medium text-foreground">first paying customer</strong>. If
        that&apos;s not enough, this probably isn&apos;t for you.
      </>
    ),
  },
  {
    question: 'Do we have to give up equity?',
    answer: (
      <>
        <strong className="font-medium text-foreground">No.</strong> Your product, your pitch, your
        decision. <strong className="font-medium text-foreground">Whoever builds, owns.</strong>
      </>
    ),
  },
  {
    question: 'Do I need MedTech experience?',
    answer: (
      <>
        <strong className="font-medium text-foreground">No.</strong> We provide domain access,
        clinical partners, and problem context. You just need the skills and the drive to solve hard
        problems.
      </>
    ),
  },
  {
    question: 'Do I have to speak German?',
    answer: (
      <>
        It helps on the business and sales side. If you&apos;re focused on tech or design, English
        is fine.
      </>
    ),
  },
  {
    question: 'Can I participate online?',
    answer: (
      <>
        <strong className="font-medium text-foreground">No.</strong> We go out and touch grass.
        In-person only, Munich.
      </>
    ),
  },
  {
    question: 'Do I have to be a student?',
    answer: (
      <>
        Nope. Recent graduates and young professionals are welcome. No hard cut-off. If you&apos;re
        at the start of your career and want to build something real,{' '}
        <strong className="font-medium text-foreground">we want you in</strong>.
      </>
    ),
  },
  {
    question: 'Can I do it next to studying?',
    answer: (
      <>
        Yes, but be realistic. If you&apos;re taking 6+ courses and a working student job, it might
        be a stretch. The{' '}
        <strong className="font-medium text-foreground">
          more time you put in, the more you get out
        </strong>
        .
      </>
    ),
  },
  {
    question: 'Can I do it next to a working student job?',
    answer: (
      <>
        It depends. Some manage both, especially if they can adjust hours. Just be{' '}
        <strong className="font-medium text-foreground">honest with yourself</strong> about your
        capacity.
      </>
    ),
  },
];
