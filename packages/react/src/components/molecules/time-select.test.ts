import { describe, expect, it } from 'vitest';
import { timeMatch } from './time-select';

const times = ['06:00', '07:30', '09:00', '09:30', '10:00', '13:05', '17:00', '17:30', '17:35', '19:55', '21:00'];
const hits = (q: string) => times.filter((t) => timeMatch(t, q));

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
