import { describe, expect, it } from 'vitest';
import { safeRedirect } from '../redirect';

describe('safeRedirect', () => {
  it('keeps same-site paths', () => {
    expect(safeRedirect('/products/1?x=2')).toBe('/products/1?x=2');
  });

  it.each([null, '', 'https://evil.example', '//evil.example', '/\\evil.example'])('falls back for %s', (value) => {
    expect(safeRedirect(value)).toBe('/');
  });
});
