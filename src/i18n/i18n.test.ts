import { describe, expect, it } from 'vitest';
import { LEVELS, PROBLEM_COUNT } from '../content/levels';
import { TOURS } from '../content/tours';
import { PATTERNS, CHORD_COLLECTIONS } from '../content/practice';
import { CITIES } from '../content/cities';
import { BADGES } from '../state/progress';
import { hasMsg, t, tx } from '.';

describe('i18n', () => {
  it('fills variables and leaves ChordPro braces alone', () => {
    expect(t('xp.toast', { n: 20, why: 'lesson done' })).toBe('+20 XP · lesson done');
    expect(t('add.bodyPh')).toContain('{c: Verse 1}');
  });

  it('has text for every piece of content referenced by id', () => {
    const keys = [
      ...LEVELS.flatMap((lv) => [`levels.${lv.n}.title`, `levels.${lv.n}.si`]),
      ...LEVELS.flatMap((lv) =>
        lv.lessons.flatMap((l) => [
          `lessons.${l.id}.title`,
          `lessons.${l.id}.desc`,
          `lessons.${l.id}.task`,
          ...(l.link ? [`lessons.${l.id}.linkLabel`] : []),
        ]),
      ),
      ...Array.from({ length: PROBLEM_COUNT }, (_, i) => `problems.${i}.q`),
      ...Object.entries(TOURS).flatMap(([name, steps]) => steps.map((_, i) => `tours.${name}.${i}.text`)),
      ...PATTERNS.map((p) => `patterns.${p.id}`),
      ...CHORD_COLLECTIONS.map((c) => `chords.collections.${c.id}`),
      ...CITIES.map((c) => `cities.${c}`),
      ...BADGES.map((b) => `badges.${b.id}`),
    ];
    expect(keys.filter((k) => !hasMsg(k))).toEqual([]);
  });

  it('returns the key itself when a message is missing', () => {
    expect(tx('nope.missing')).toBe('nope.missing');
  });
});
