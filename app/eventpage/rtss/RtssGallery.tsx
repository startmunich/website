import { Photo } from '@/components/site/photo';
import { Container } from '@/components/ui/section';

import { rtssImage } from './rtss-ui';

const photos = [
  {
    file: 'rtss-gallery-host.jpg',
    alt: 'START Munich host speaking on stage at RTSS 2025',
    position: 'object-[75%_center]',
  },
  {
    file: 'rtss-gallery-audience.jpg',
    alt: 'Audience members listening at START Munich RTSS 2025',
    position: undefined,
  },
  {
    file: 'rtss-gallery-stage.jpg',
    alt: 'A presenter addressing the RTSS 2025 audience beneath a large stage screen',
    position: 'object-[20%_center]',
  },
];

/** Three frames from the last edition. */
export default function RtssGallery() {
  return (
    <section aria-label="Scenes from START Munich RTSS 2025" className="pb-16 md:pb-24 lg:pb-30">
      <Container className="grid gap-4 sm:grid-cols-3">
        {photos.map((photo) => (
          <Photo
            key={photo.file}
            src={rtssImage(photo.file)}
            alt={photo.alt}
            sizes="(max-width: 640px) 100vw, 33vw"
            className="aspect-4/3 sm:aspect-3/4"
            imageClassName={photo.position}
          />
        ))}
      </Container>
    </section>
  );
}
