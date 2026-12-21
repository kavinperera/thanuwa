import { describe, expect, it } from 'vitest';
import en from './en.json';
import si from './si.json';
import ta from './ta.json';
import { locale, setLocale, t } from './index';

type Tree = { [k: string]: string | Tree };
function flat(o: Tree, p = ''): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(o)) {
    const key = p ? `${p}.${k}` : k;
    if (typeof v === 'string') out[key] = v;
    else Object.assign(out, flat(v, key));
  }
  return out;
}
const vars = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
const EN = flat(en as unknown as Tree);
const base = (k: string) => k.replace(/\.(zero|one|two|few|many|other)$/, '.other');

describe.each([
  ['si', si],
  ['ta', ta],
])('%s.json', (_, dict) => {
  const D = flat(dict as unknown as Tree);
  it('only has keys that English has', () => {
    // A language without plural forms may give one string for a plural key.
    const stray = Object.keys(D).filter((k) => !(k in EN) && !(base(k) in EN) && !(`${k}.other` in EN));
    expect(stray).toEqual([]);
  });
  it('keeps every {placeholder}', () => {
    const wrong = Object.entries(D).filter(([k, v]) => {
      const e = EN[k] ?? EN[base(k)] ?? EN[`${k}.other`];
      return e !== undefined && vars(e).join() !== vars(v).join();
    });
    expect(wrong).toEqual([]);
  });
});

describe('t()', () => {
  it('chooses plural forms and falls back to English', async () => {
    expect(t('practice.result', { n: 1 })).toBe('1 change');
    expect(t('practice.result', { n: 3 })).toBe('3 changes');
    await setLocale('si');
    expect(t('nav.songs')).toBe('ගීත');
    await setLocale('ta');
    expect(t('nav.songs')).toBe('பாடல்கள்');
    expect(t('songs.search')).toBe('Search songs or artists');
    await setLocale('en');
    expect(locale.value).toBe('en');
  });
});
