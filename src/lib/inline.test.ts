import { describe, expect, it } from 'vitest';
import { parseInline, plainInline } from './inline';

describe('parseInline', () => {
  it('splits links, citations, phone, email and bold', () => {
    expect(parseInline('See [map](https://x.gov/a).[^2] Call {tel:407-555-0100} or {mail:a@b.gov}, **GC-2**')).toEqual([
      { t: 'text', v: 'See ' },
      { t: 'link', v: 'map', href: 'https://x.gov/a' },
      { t: 'text', v: '.' },
      { t: 'cite', n: 2 },
      { t: 'text', v: ' Call ' },
      { t: 'tel', v: '407-555-0100' },
      { t: 'text', v: ' or ' },
      { t: 'mail', v: 'a@b.gov' },
      { t: 'text', v: ', ' },
      { t: 'bold', v: 'GC-2' },
    ]);
  });

  it('leaves plain text alone and ignores non-http links', () => {
    expect(parseInline('a [b](javascript:alert(1)) c')).toEqual([{ t: 'text', v: 'a [b](javascript:alert(1)) c' }]);
  });

  it('drops citations from plain text', () => {
    expect(plainInline('Zoning first.[^1] Then **BTR**.')).toBe('Zoning first. Then BTR.');
  });
});
