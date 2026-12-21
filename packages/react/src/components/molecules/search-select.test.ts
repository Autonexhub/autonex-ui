import { describe, expect, it } from 'vitest';
import { defaultMatch, timeMatch } from './search-select';

const t = (v: string) => ({ value: v, label: v });
const times = ['06:00', '07:30', '09:00', '09:30', '10:00', '13:05', '17:00', '17:30', '17:35', '19:55', '21:00'].map(t);
const hits = (q: string) => times.filter((o) => timeMatch(o, q)).map((o) => o.value);

describe('timeMatch: the way people type a time', () => {
  it('hour only', () => {
    expect(hits('17')).toEqual(['17:00', '17:30', '17:35']);
    expect(hits('9')).toEqual(['09:00', '09:30']); // «9» = nine o'clock, not 19:xx
    expect(hits('1')).toEqual(['10:00', '13:05', '17:00', '17:30', '17:35', '19:55']);
  });
  it('hour and minutes with or without separator', () => {
    expect(hits('1730')).toEqual(['17:30']);
    expect(hits('17:3')).toEqual(['17:30', '17:35']);
    expect(hits('17.30')).toEqual(['17:30']);
    expect(hits('930')).toEqual(['09:30']);
    expect(hits('9:3')).toEqual(['09:30']);
    expect(hits('9h')).toEqual(['09:00', '09:30']);
  });
  it('empty or text-only search shows everything', () => {
    expect(hits('')).toHaveLength(times.length);
    expect(hits('h')).toHaveLength(times.length);
  });
});

describe('defaultMatch: words, accents and keywords', () => {
  const o = { value: '7', label: 'Jonnathan Herrera (prueba)', sublabel: 'Natación · Fitness', keywords: ['monitor'] };
  it('every word must appear, accents ignored', () => {
    expect(defaultMatch(o, 'jonn')).toBe(true);
    expect(defaultMatch(o, 'herrera natacion')).toBe(true);
    expect(defaultMatch(o, 'monitor')).toBe(true);
    expect(defaultMatch(o, 'bruno')).toBe(false);
  });
});
