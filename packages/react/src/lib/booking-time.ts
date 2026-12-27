/**
 * Horas de una reserva (Booking*, AgendaExceptions). Las horas llegan como hora de pared del anfitrión
 * ('YYYY-MM-DD' + 'HH:mm' en su zona); el invitado puede estar en otra, así que se muestra también la suya.
 * Funciones puras sobre Intl: sin librería de fechas, sin depender de la zona del navegador salvo `viewerTimeZone()`.
 */

import { getLocale } from './locale';

/** Offset (ms) of `tz` at `instant`: wall time read as UTC minus the instant. */
export function tzOffsetMs(instant: number, tz: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(instant);
  const g = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute'), g('second')) - Math.floor(instant / 1000) * 1000;
}

/** The instant of a wall time in `tz` ('2026-12-24', '10:00'). */
export function wallToInstant(date: string, time: string, tz: string): number {
  const [y, m, d] = date.split('-').map(Number);
  const [hh, mm] = time.split(':').map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  const first = guess - tzOffsetMs(guess, tz);
  return guess - tzOffsetMs(first, tz);
}

export const viewerTimeZone = (): string => Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Madrid';

/** 'Europe/Madrid' → 'Madrid', 'America/New_York' → 'New York'. */
export const tzCity = (tz: string) => (tz.split('/').pop() ?? tz).replace(/_/g, ' ');

/** 'HH:mm' of an instant in `tz`. */
export const timeIn = (instant: number, tz: string) =>
  new Intl.DateTimeFormat('es-ES', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(instant);

/** When a meeting that starts at `date time` (wall time in `tz`) and lasts `minutes` ends, as 'HH:mm' in `shownTz` (default `tz`). */
export const endTime = (date: string, time: string, minutes: number, tz: string, shownTz: string = tz) =>
  timeIn(wallToInstant(date, time, tz) + minutes * 60_000, shownTz);

const dateKeyIn = (instant: number, tz: string) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(instant);

/**
 * The candidate's own time for a slot, when their zone gives a different clock: { time: '04:00', dayShift: -1 | 0 | 1 }.
 * null when both clocks agree (the common case: same zone).
 */
export function guestTime(date: string, time: string, hostTz: string, guestTz: string): { time: string; dayShift: number } | null {
  const instant = wallToInstant(date, time, hostTz);
  const theirs = timeIn(instant, guestTz);
  const theirDate = dateKeyIn(instant, guestTz);
  if (theirs === time && theirDate === date) return null;
  const dayShift = Math.round((Date.parse(`${theirDate}T00:00:00Z`) - Date.parse(`${date}T00:00:00Z`)) / 86_400_000);
  return { time: theirs, dayShift };
}

/** 'jueves, 24 de diciembre' in the app's language (the date as written, no zone shift). */
export function dateLong(date: string, withYear = false): string {
  const [y, m, d] = date.split('-').map(Number);
  return new Intl.DateTimeFormat(getLocale(), {
    timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', ...(withYear ? { year: 'numeric' } : {}),
  }).format(Date.UTC(y, m - 1, d, 12));
}

/** Calendar cells are local-midnight Dates: 'YYYY-MM-DD' of the cell, and back. */
export const toDateKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const fromDateKey = (key: string) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
};

/** «Añadir a Google Calendar» link (no login needed to build it; the user's Google account opens it). */
export function googleCalendarUrl(e: { title: string; startMs: number; endMs: number; details?: string; location?: string | null }): string {
  const fmt = (ms: number) => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const q = new URLSearchParams({ action: 'TEMPLATE', text: e.title, dates: `${fmt(e.startMs)}/${fmt(e.endMs)}` });
  if (e.details) q.set('details', e.details);
  if (e.location) q.set('location', e.location);
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}
