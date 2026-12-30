import type { Meta, StoryObj } from '@storybook/react-vite';
import { GoogleCalendarCard, type GoogleCalendarEntry } from '@autonexhub/react';

const meta: Meta = {
  title: 'Pantallas de Marta/Integrations',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Conecta el Google Calendar de una persona: en qué calendario se crean sus reuniones (solo en los que puede escribir) y cuáles la marcan como ocupada. Desconectar pregunta antes.',
      },
    },
  },
};
export default meta;
type Story = StoryObj;

const CALS: GoogleCalendarEntry[] = [
  { id: 'marta@example.com', summary: 'marta@example.com', access_role: 'owner', primary: true },
  { id: 'equipo', summary: 'Equipo', access_role: 'writer' },
  { id: 'festivos', summary: 'Festivos en España', access_role: 'reader' },
];
const noop = () => {};
const base = { busy: false, onConnect: noop, onDisconnect: noop, onSaveCalendars: noop };

export const GoogleCalendarCardSinConectar: Story = {
  name: 'GoogleCalendarCard: sin conectar',
  render: () => <GoogleCalendarCard {...base} google={{ connected: false }} calendars={null} loadingCalendars={false} />,
};

export const GoogleCalendarCardConectado: Story = {
  name: 'GoogleCalendarCard: conectado',
  render: () => (
    <GoogleCalendarCard {...base} calendars={CALS} loadingCalendars={false}
      google={{ connected: true, account_email: 'marta@example.com', calendar_id: 'marta@example.com', busy_calendar_ids: ['marta@example.com', 'festivos'] }} />
  ),
};

export const GoogleCalendarCardCargando: Story = {
  name: 'GoogleCalendarCard: cargando',
  render: () => <GoogleCalendarCard {...base} google={{ connected: true, account_email: 'marta@example.com' }} calendars={null} loadingCalendars />,
};
