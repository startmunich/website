import type { Metadata } from 'next';

import RtssContent from './RtssContent';

const OG_IMAGE = {
  url: '/eventpage/rtss/og-image.png?v=hand',
  width: 1200,
  height: 630,
  alt: 'Robotic hand with RTSS lettering',
};

export const metadata: Metadata = {
  title: 'Road to START Summit',
  description:
    "START Munich's DeepTech pitching competition for 300+ founders, investors and students. Next edition: winter 2027 in Munich, date and venue coming soon.",
  alternates: { canonical: 'https://www.startmunich.de/eventpage/rtss' },
  openGraph: {
    url: 'https://www.startmunich.de/eventpage/rtss',
    title: 'Road to START Summit | START Munich',
    description: '',
    images: [OG_IMAGE],
  },
  // The root layout points Twitter at the site logo; this page needs its own card
  // or the share preview falls back to the logo instead of the event artwork.
  twitter: {
    card: 'summary_large_image',
    title: 'Road to START Summit | START Munich',
    description: '',
    images: [OG_IMAGE.url],
  },
};

export default function RtssPage() {
  return <RtssContent />;
}
