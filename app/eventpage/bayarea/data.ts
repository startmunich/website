/** Content of the START goes Bay Area page. Assets live in public/eventpage/bayarea/assets. */

const ASSETS = '/eventpage/bayarea/assets';

export const CONTACT = 'mailto:bayarea@startmunich.de';

export type Affiliation = 'Y Combinator' | 'EWOR';

type AlumniStartup = { name: string; href: string; logo: string; affiliations: Affiliation[] };

export const alumniStartups = (
  [
    { name: 'IDnow', href: 'https://www.idnow.io/', logo: 'idnow.jpg', affiliations: [] },
    {
      name: 'Spherecast',
      href: 'https://www.spherecast.ai/',
      logo: 'spherecast.svg',
      affiliations: ['Y Combinator', 'EWOR'],
    },
    {
      name: 'Trade Republic',
      href: 'https://traderepublic.com/',
      logo: 'trade-republic.png',
      affiliations: [],
    },
    {
      name: 'Dalus',
      href: 'https://www.dalus.io/',
      logo: 'dalus.png',
      affiliations: ['Y Combinator'],
    },
    {
      name: 'Finto',
      href: 'https://www.gofinto.com/',
      logo: 'finto.png',
      affiliations: ['Y Combinator'],
    },
    {
      name: 'HeyTelo',
      href: 'https://heytelo.com',
      logo: 'heytelo.png',
      affiliations: ['Y Combinator'],
    },
    {
      name: 'Lio',
      href: 'https://www.asklio.ai/',
      logo: 'lio.png',
      affiliations: ['Y Combinator'],
    },
    {
      name: 'Mango Medical',
      href: 'https://www.mangomedical.io/',
      logo: 'mango-medical.png',
      affiliations: ['Y Combinator'],
    },
    {
      name: 'Mercura',
      href: 'https://www.mercura.ai/',
      logo: 'mercura.png',
      affiliations: ['Y Combinator'],
    },
    {
      name: 'PUNKU.AI',
      href: 'https://www.punku.ai/',
      logo: 'punku-ai.png',
      affiliations: ['EWOR'],
    },
    { name: 'Sleak AI', href: 'https://sleak.ai/', logo: 'sleak-ai.png', affiliations: ['EWOR'] },
    {
      name: 'Tackle',
      href: 'https://www.timetackle.com/',
      logo: 'tackle.png',
      affiliations: ['Y Combinator'],
    },
  ] satisfies AlumniStartup[]
).map((startup): AlumniStartup => ({ ...startup, logo: `${ASSETS}/startups/${startup.logo}` }));

export type BayAreaPhoto = { src: string; alt: string; caption?: string };

export const programmePhotos: BayAreaPhoto[] = [
  { src: `${ASSETS}/IMG_1382.jpg`, alt: 'START Munich group at the Golden Gate Bridge' },
  {
    src: `${ASSETS}/stanford.jpg`,
    alt: 'START Munich visiting a robotics laboratory at Stanford',
    caption: 'A closer look at the future',
  },
  { src: `${ASSETS}/mgv.jpg`, alt: 'START Munich group visiting MGV' },
  {
    src: `${ASSETS}/IMG_1881.jpg`,
    alt: 'Trip participants on a university campus',
    caption: 'Out of the classroom',
  },
];

export const participantPhotos: BayAreaPhoto[] = [
  { src: `${ASSETS}/IMG_1929.jpg`, alt: 'Trip participants sharing a meal' },
  { src: `${ASSETS}/IMG_9570.jpg`, alt: 'START Munich trip participants together' },
  {
    src: `${ASSETS}/IMG_1569.jpg`,
    alt: 'A company visit and conversation',
    caption: 'The conversations in between',
  },
  { src: `${ASSETS}/IMG_1577.jpg`, alt: 'Participants listening during a visit' },
];

/** Last year's visits. Two marks have no confirmed company name yet. */
export const visits = [
  { name: 'NVIDIA', logo: 'visit-1.png' },
  { name: 'Notion', logo: 'visit-2.png' },
  { name: 'Y Combinator', logo: 'visit-3.png' },
  { name: 'Visited company (mark)', logo: 'visit-4.png' },
  { name: 'Stanford University', logo: 'visit-5.png' },
  { name: 'Visited company (wing mark)', logo: 'visit-6.png' },
  { name: 'Spherecast', logo: 'visit-7.png' },
  { name: 'Andreessen Horowitz', logo: 'visit-8.png' },
].map((visit) => ({ ...visit, logo: `${ASSETS}/logos/${visit.logo}` }));

export const organisers = [
  {
    name: 'Mohammed Thabit',
    image: 'mohammed.png',
    href: 'https://www.linkedin.com/in/mohammed-ws-thabit/',
  },
  {
    name: 'Sonja Siebeneicher',
    image: 'sonja.png',
    href: 'https://www.linkedin.com/in/siebeneicher/',
  },
  {
    name: 'Anna Markgraf',
    image: 'anna.png',
    href: 'https://www.linkedin.com/in/anna-markgraf-5ba391272/',
  },
  {
    name: 'Benedikt Grabmaier',
    image: 'benedikt.png',
    href: 'https://www.linkedin.com/in/benedikt-grabmaier-4ba7b4295/',
  },
  { name: 'Max Lehl', image: 'max.png', href: 'https://www.linkedin.com/in/maxlehl/' },
].map((person) => ({ ...person, image: `${ASSETS}/team/${person.image}` }));
