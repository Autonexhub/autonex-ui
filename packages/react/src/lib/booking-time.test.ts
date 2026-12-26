import { describe, expect, it } from 'vitest';
import { setLocale } from './locale';
import { dateLong, fromDateKey, googleCalendarUrl, guestTime, timeIn, toDateKey, tzCity, wallToInstant, endTime } from './booking-time';

describe('bookingTime (PRODUCT-1309)', () => {
  it('wall time → instant, across DST', () => {
    expect(new Date(wallToInstant('2026-12-24', '10:00', 'Europe/Madrid')).toISOString()).toBe('2026-12-24T09:00:00.000Z'); // CET
    expect(new Date(wallToInstant('2026-07-01', '10:00', 'Europe/Madrid')).toISOString()).toBe('2026-07-01T08:00:00.000Z'); // CEST
    expect(new Date(wallToInstant('2026-03-29', '03:30', 'Europe/Madrid')).toISOString()).toBe('2026-03-29T01:30:00.000Z'); // day of the change
    expect(new Date(wallToInstant('2026-12-24', '10:00', 'America/New_York')).toISOString()).toBe('2026-12-24T15:00:00.000Z');
  });

  it('the candidate\'s own time: none in the same zone; shifted clock and day elsewhere', () => {
    expect(guestTime('2026-12-24', '10:00', 'Europe/Madrid', 'Europe/Madrid')).toBeNull();
    expect(guestTime('2026-12-24', '10:00', 'Europe/Madrid', 'Europe/Paris')).toBeNull(); // same clock
    expect(guestTime('2026-12-24', '10:00', 'Europe/Madrid', 'Atlantic/Canary')).toEqual({ time: '09:00', dayShift: 0 });
    expect(guestTime('2026-12-24', '01:00', 'Europe/Madrid', 'America/Bogota')).toEqual({ time: '19:00', dayShift: -1 });
    expect(guestTime('2026-12-24', '23:00', 'Europe/Madrid', 'Asia/Tokyo')).toEqual({ time: '07:00', dayShift: 1 });
  });

  it('labels and keys', () => {
    expect(dateLong('2026-12-24')).toBe('jueves, 24 de diciembre');
    expect(dateLong('2026-12-24', true)).toBe('jueves, 24 de diciembre de 2026');
    setLocale('ca-ES');
    expect(dateLong('2026-12-24')).toBe('dijous, 24 de desembre');
    setLocale('es-ES');
    expect(tzCity('America/New_York')).toBe('New York');
    expect(timeIn(Date.UTC(2026, 11, 24, 9, 5), 'Europe/Madrid')).toBe('10:05');
    expect(toDateKey(fromDateKey('2026-01-05'))).toBe('2026-01-05');
  });

  it('end time of a meeting (host wall time, or the guest\'s), across DST', () => {
    expect(endTime('2026-12-24', '10:00', 60, 'Europe/Madrid')).toBe('11:00');
    expect(endTime('2026-12-24', '10:30', 45, 'Europe/Madrid')).toBe('11:15');
    expect(endTime('2026-12-24', '23:30', 60, 'Europe/Madrid')).toBe('00:30');
    expect(endTime('2026-12-24', '10:00', 60, 'Europe/Madrid', 'America/Argentina/Buenos_Aires')).toBe('07:00');
    expect(endTime('2026-03-29', '01:30', 60, 'Europe/Madrid')).toBe('03:30');               // spring forward: one real hour
  });

  it('Google Calendar link', () => {
    const u = new URL(googleCalendarUrl({ title: 'Entrevista con Ana', startMs: Date.UTC(2026, 11, 24, 9), endMs: Date.UTC(2026, 11, 24, 9, 30),
      location: 'https://meet.google.com/x' }));
    expect(u.origin + u.pathname).toBe('https://calendar.google.com/calendar/render');
    expect(u.searchParams.get('dates')).toBe('20261224T090000Z/20261224T093000Z');
    expect(u.searchParams.get('text')).toBe('Entrevista con Ana');
    expect(u.searchParams.get('location')).toBe('https://meet.google.com/x');
  });
});
