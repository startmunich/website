import { describe, expect, test } from 'vitest';

import { emailFromSignupParam, withoutSignupParam } from '@/lib/newsletter';

describe('emailFromSignupParam', () => {
  test.each([
    ['ada@example.com', 'ada@example.com'],
    [' ada@example.com ', 'ada@example.com'],
    // `?signup=ada+start@example.com` arrives with the plus decoded to a space.
    ['ada start@example.com', 'ada+start@example.com'],
    ['{{ contact.EMAIL }}', ''],
    ['not-an-email', ''],
    [undefined, ''],
    [['a@example.com', 'b@example.com'], ''],
  ])('%j → %j', (value, expected) => {
    expect(emailFromSignupParam(value)).toBe(expected);
  });
});

describe('withoutSignupParam', () => {
  test('drops only the address', () => {
    expect(
      withoutSignupParam('https://www.startmunich.de/newsletter?signup=a@example.com&utm_source=x'),
    ).toBe('https://www.startmunich.de/newsletter?utm_source=x');
  });

  test.each([
    'https://www.startmunich.de/newsletter',
    'https://www.startmunich.de/events?signup=1',
  ])('leaves %s alone', (href) => {
    expect(withoutSignupParam(href)).toBeNull();
  });
});
