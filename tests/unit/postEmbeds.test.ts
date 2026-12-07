import { describe, expect, test, vi } from 'vitest';

/**
 * Pins the link → embed URL conversion for post videos and LinkedIn posts.
 * Editors paste whatever share link their app gives them; a format we stop
 * recognising silently drops the block from the page, so each accepted shape
 * is listed here.
 */

vi.mock('server-only', () => ({}));
vi.mock('@/sanity/client', () => ({ sanityFetch: async () => null }));
vi.mock('next-sanity', () => ({ defineQuery: (q: string) => q }));

const { toLinkedInEmbedUrl, toVideoEmbedUrl } = await import('@/lib/posts');

describe('toVideoEmbedUrl', () => {
  test.each([
    ['https://www.youtube.com/watch?v=abc123', 'https://www.youtube-nocookie.com/embed/abc123'],
    ['https://youtu.be/abc123', 'https://www.youtube-nocookie.com/embed/abc123'],
    ['https://www.youtube.com/shorts/abc123', 'https://www.youtube-nocookie.com/embed/abc123'],
    ['https://vimeo.com/123456789', 'https://player.vimeo.com/video/123456789'],
    [
      'https://drive.google.com/file/d/FILE_id-1/view?usp=sharing',
      'https://drive.google.com/file/d/FILE_id-1/preview',
    ],
  ])('%s', (input, expected) => {
    expect(toVideoEmbedUrl(input)).toBe(expected);
  });

  test('rejects hosts we do not embed', () => {
    expect(toVideoEmbedUrl('https://example.com/video.mp4')).toBeUndefined();
    expect(toVideoEmbedUrl('not a url')).toBeUndefined();
  });

  test('rejects look-alike YouTube hosts and malformed ids', () => {
    expect(toVideoEmbedUrl('https://evilyoutube.com/watch?v=abc123')).toBeUndefined();
    expect(toVideoEmbedUrl('https://youtube.com.evil.example/watch?v=abc123')).toBeUndefined();
    expect(toVideoEmbedUrl('https://youtu.be/abc123/extra')).toBeUndefined();
  });
});

describe('toLinkedInEmbedUrl', () => {
  test.each([
    [
      'https://www.linkedin.com/feed/update/urn:li:activity:7443899749373661184',
      'https://www.linkedin.com/embed/feed/update/urn:li:activity:7443899749373661184',
    ],
    [
      'https://www.linkedin.com/feed/update/urn:li:share:7435603494218166272',
      'https://www.linkedin.com/embed/feed/update/urn:li:share:7435603494218166272',
    ],
    [
      'https://www.linkedin.com/posts/startmunich_hack-activity-7443899749373661184-tqwt?utm_source=share',
      'https://www.linkedin.com/embed/feed/update/urn:li:activity:7443899749373661184',
    ],
  ])('%s', (input, expected) => {
    expect(toLinkedInEmbedUrl(input)).toBe(expected);
  });

  test('rejects links without a post id', () => {
    expect(toLinkedInEmbedUrl('https://www.linkedin.com/company/startmunich')).toBeUndefined();
  });
});
