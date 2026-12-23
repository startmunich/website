/**
 * Content for the Road to START Summit microsite.
 *
 * The event copy is fixed by the organisers, so it lives here rather than in
 * Sanity: only `/`–`/partners` are CMS-driven, and this is a one-off campaign
 * page whose links and agenda change per edition.
 */

export const rtssConfig = {
  title: 'Road to START Summit',
  /** The next edition's year, displayed large above the closing call. */
  year: '2027',
  city: 'Munich',
  /** The next edition has no date or venue yet; set both here once they are fixed. */
  edition: 'Winter 2027',
  nextEdition: 'Next edition: winter 2027, date and venue coming soon',
  /** Event-specific attendee ticket booking. */
  ticketUrl: 'https://luma.com/road-to-start-summit',
} as const;

/** In-page sections, for the top bar and the footer. */
export const navItems = [
  { label: 'About', href: '#about' },
  { label: 'Speakers & jury', href: '#speakers' },
  { label: 'Schedule', href: '#schedule' },
  { label: 'Partners', href: '#partners' },
  { label: 'FAQ', href: '#questions' },
];

export const aboutCopy = [
  'Road to START Summit is Munich’s startup pitching night. This year it’s all about deep tech, with pitches, a keynote, a panel and booths. Around the programme you meet founders, investors and students, with food and drinks included.',
];

export type Session = {
  /** 24-hour start time; the programme deliberately shows no end times. */
  start: string;
  title: string;
  description: string;
};

export const schedule: Session[] = [
  {
    start: '17:00',
    title: 'Booths and food',
    description: 'Arrive, explore the booths, and enjoy food, drinks, Glühwein, and relaxed beats.',
  },
  {
    start: '18:30',
    title: 'Intro',
    description: 'Our host welcomes you and walks you through the evening and the START programs.',
  },
  {
    start: '18:45',
    title: 'Keynote',
    description: 'Get inspired by a founder who is building the future.',
  },
  {
    start: '19:05',
    title: 'Panel',
    description: 'Top founders share real insights, and you can ask your own questions.',
  },
  {
    start: '19:35',
    title: 'Pitches, part 1',
    description: 'Watch the first group of startups pitch live on stage.',
  },
  {
    start: '20:05',
    title: 'Break',
    description: 'Recharge, meet fellow founders, and visit the booths.',
  },
  {
    start: '20:25',
    title: 'Pitches, part 2',
    description: 'Watch the remaining startups pitch live on stage.',
  },
  {
    start: '21:25',
    title: 'Jury deliberation',
    description: 'Our jury picks the winner while you mingle.',
  },
  {
    start: '21:40',
    title: 'Winner',
    description: 'Find out who wins, then celebrate with snacks.',
  },
  {
    start: '22:00',
    title: 'Networking',
    description: 'Meet fellow attendees and continue the conversation.',
  },
];

export type FaqItem = {
  question: string;
  answer: string;
  /** Rendered as underlined links below the answer. */
  links?: { label: string; href: string }[];
};

export const faqs: FaqItem[] = [
  {
    question: 'What is the Road to START Summit?',
    answer:
      'Road to START Summit is a series of events organized by START chapters throughout Europe. START Munich hosts a student-organized pitching competition to identify promising startups that will represent Munich at START Summit in St. Gallen.',
  },
  {
    question: 'Where and when does it take place?',
    answer:
      'The next edition takes place in Munich in winter 2027. The date and venue are coming soon; we announce them here and on Luma.',
  },
  {
    question: 'What are the requirements for startups?',
    answer:
      'Your startup was founded in 2024 or later, is in Seed or Pre-Seed stage, and is an independent legal entity. There are no limitations regarding the amount of funding you have already received. Your startup must have a deep tech focus.',
  },
  {
    question: 'What does deep tech focus mean?',
    answer:
      'We all know the classic SaaS startups built around GPT wrappers that can now be implemented with AI in two hours. We’re looking for startups that dare to dream: scientifically backed startups building something extraordinary that cannot easily be replicated with a Claude Pro subscription.',
  },
  {
    question: 'What can the winning startup receive?',
    answer:
      'The winner secures a spot at START Summit in St. Gallen, a guaranteed startup booth, a startup pass, and the opportunity to compete for CHF 10,000 in prize money.',
  },
  {
    question: 'How is it different from START Hack League Munich?',
    answer:
      'START Hack League Munich is a weekend-long hackathon where students build software and hardware projects. Road to START Summit is a pitching competition for startups.',
  },
  {
    question: 'How can I attend?',
    answer:
      'Startup applications for the 2027 edition are not open yet. Tickets go on sale on Luma once the date and venue are set.',
    links: [{ label: 'Tickets', href: rtssConfig.ticketUrl }],
  },
];

const theresaTreffers = {
  name: 'Prof. Dr. Theresa Treffers',
  role: 'Professor of Management & Entrepreneurship, Seeburg Castle University',
  image: 'theresa-treffers-portrait.webp',
  linkedin: 'https://www.linkedin.com/in/prof-dr-theresa-treffers/',
  bio: 'Theresa is a professor of management and entrepreneurship at Seeburg Castle University and a senior academic councillor at TUM School of Management. Her research focuses on deep tech and impact entrepreneurship, startup teams, and AI in the workplace.',
};

/** Verified public profiles; portrait and biography sources accompany the local assets. */
export const speakersAndJury = [
  {
    name: 'Felix Haas',
    category: 'Speaker',
    role: 'Entrepreneur, investor & Bits & Pretzels co-host',
    image: 'felix-haas-supplied.png',
    linkedin: 'https://www.linkedin.com/in/felixhaas/',
    bio: 'Felix co-founded amiando and IDnow and is a co-host of Bits & Pretzels. A founder of START Munich, he brings experience in building companies, investing in startups, and connecting the next generation of entrepreneurs.',
  },
  {
    name: 'Balázs Nagy',
    category: 'Speaker',
    role: 'CEO & Co-Founder, TYTAN Technologies',
    image: 'balazs-nagy-supplied.png',
    linkedin: 'https://www.linkedin.com/in/balazsnagy1994/',
    bio: 'Balázs is CEO and co-founder of TYTAN Technologies. He is building AI-powered drone defence systems for European armed forces, turning aerospace engineering into technology that protects people and critical infrastructure.',
  },
  {
    name: 'Marc Ewenz',
    category: 'Speaker',
    role: 'CTO & Co-Founder, Hypersonica',
    image: 'marc-ewenz.webp',
    linkedin: 'https://www.linkedin.com/in/marcewenz/',
    bio: 'Marc leads technology at Hypersonica, which he co-founded with Philipp Kerth in 2023. He earned his doctorate at the University of Oxford and worked in management consulting before starting the company.',
  },
  {
    name: 'Benjamin Erhart',
    category: 'Speaker',
    role: 'Managing Partner, UVC Partners',
    image: 'benjamin-erhart.webp',
    linkedin: 'https://www.linkedin.com/in/benjaminerhart/',
    bio: 'Benjamin is a managing partner at UVC Partners, where he invests in early-stage deep tech and engineering software companies. Since joining the firm in 2017, he has led investments in companies including Tacto, Proxima Fusion and planqc.',
  },
  { ...theresaTreffers, category: 'Speaker' },
  {
    name: 'Mika Voss',
    category: 'Jury',
    role: 'Investment Analyst, UVC Partners',
    image: 'mika-voss-supplied.png',
    linkedin: 'https://www.linkedin.com/in/mika-voss-501573222/',
    bio: 'Mika combines a passion for DeepTech with a data-driven approach to venture capital at UVC Partners. With experience in finance and at FINN, he brings both an investor and operator perspective to evaluating emerging companies.',
  },
  {
    name: 'Constance Perez',
    category: 'Jury',
    role: 'Investment Analyst, Climate Founders',
    image: 'constance-perez-supplied.png',
    linkedin: 'https://www.linkedin.com/in/constanceperez/',
    bio: 'Based in Munich, Constance manages dealflow and applications at Climate Founders and supports investment due diligence. Her background in environmental consulting informs her work with founders developing solutions for a more sustainable future.',
  },
  {
    name: 'Omar Hedeya',
    category: 'Jury',
    role: 'Investment Manager, Project A',
    image: 'omar-hedeya.webp',
    linkedin: 'https://www.linkedin.com/in/omar-hedeya/',
    bio: 'Omar is an investment manager at Project A in Munich, where he focuses on frontier technologies and emerging AI applications. Before joining Project A, he helped build TUM.ai and worked in early-stage investing at Senovo and 10x Founders.',
  },
  {
    name: 'Ale Maiano',
    category: 'Jury',
    role: 'CEO, Wilbe Group',
    image: 'ale-maiano.webp',
    linkedin: 'https://www.linkedin.com/in/apmaiano/',
    bio: 'Ale Maiano is CEO and co-founder of Wilbe Capital, investing at inception in scientists and engineers going after moonshots. He was on the founding team and wrote the first check in Proxima Fusion and Apoha. Through Wilbe Foundation, nearly 2,000 researchers have access to TTO negotiation support and free founder know-how.',
  },
  { ...theresaTreffers, category: 'Jury' },
] as const;
