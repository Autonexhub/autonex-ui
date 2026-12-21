import type { Meta, StoryObj } from '@storybook/react';
import { GoogleCalendarCard, type GoogleCalendarEntry } from '@autonexhub/react';

/**
 * GoogleCalendarCard — connect a person's Google Calendar (Marta › Agenda › Configuración): connect / disconnect
 * (with confirmation), the calendar where meetings are created (writable ones only) and the calendars that mark the
 * person busy. Text comes from `labels` (Spanish by default).
 */
const meta: Meta = { title: '2-Molecules/GoogleCalendarCard', tags: ['autodocs'], parameters: { layout: 'padded' } };
export default meta;
type Story = StoryObj;

const CALS: GoogleCalendarEntry[] = [
  { id: 'marta@example.com', summary: 'marta@example.com', access_role: 'owner', primary: true },
  { id: 'equipo', summary: 'Equipo', access_role: 'writer' },
  { id: 'festivos', summary: 'Festivos en España', access_role: 'reader' },
];
const noop = () => {};
const base = { busy: false, onConnect: noop, onDisconnect: noop, onSaveCalendars: noop };

export const SinConectar: Story = { render: () => <GoogleCalendarCard {...base} google={{ connected: false }} calendars={null} loadingCalendars={false} /> };
export const CargandoCalendarios: Story = {
  render: () => <GoogleCalendarCard {...base} google={{ connected: true, account_email: 'marta@example.com' }} calendars={null} loadingCalendars />,
};
export const Conectado: Story = {
  render: () => <GoogleCalendarCard {...base} calendars={CALS} loadingCalendars={false}
    google={{ connected: true, account_email: 'marta@example.com', calendar_id: 'marta@example.com', busy_calendar_ids: ['marta@example.com', 'festivos'] }} />,
};
