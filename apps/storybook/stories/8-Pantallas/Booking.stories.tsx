import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import {
  BookingConfirmation, BookingDateStep, BookingDetailsStep, BookingHeader, BookingHostStep, BookingProgress, BookingTimeStep, Card, CardContent, dateLong,
  type BookingDetails, type BookingHost, type BookingResult,
} from '@autonexhub/react';

const meta: Meta = {
  title: 'Pantallas de Marta/Booking',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Los pasos para reservar una reunión: con quién, fecha, hora, datos y confirmada. Las horas son las de quien recibe la reunión; a quien reserva desde otra zona se le enseña debajo también la suya. Solo pintan: el estado y las llamadas los lleva la app.',
      },
    },
  },
  decorators: [(S) => <Card className="mx-auto max-w-lg"><CardContent className="flex flex-col gap-6"><S /></CardContent></Card>],
};
export default meta;
type Story = StoryObj;

const HOST: BookingHost = { id: 1, display_name: 'Marta García', title: 'Responsable de selección', duration_minutes: 30, timezone: 'Europe/Madrid' };
const DAYS = ['2026-12-22', '2026-12-23', '2026-12-28', '2026-12-29', '2027-01-04'].map((date) => ({ date }));
const SLOTS = ['09:00', '09:30', '10:00', '11:30', '12:00', '16:00', '16:30'];
const noop = () => {};
const reservada = (scheduled_at: string): BookingResult => ({
  meeting: { scheduled_at, duration_minutes: 30, timezone: 'Europe/Madrid', host_name: HOST.display_name, google_meet_link: 'https://meet.google.com/abc-defg-hij' },
  manage_url: '#',
});

function Pagina({ children, step }: { children: ReactNode; step: 'date' | 'time' | 'details' | 'done' }) {
  return (
    <>
      <BookingHeader host={HOST} positionTitle="Account Executive" />
      <BookingProgress step={step} />
      {children}
    </>
  );
}

export const Recorrido: Story = {
  name: 'De principio a fin',
  render: function Recorrido() {
    const [date, setDate] = useState<string | null>(null);
    const [time, setTime] = useState<string | null>(null);
    const [details, setDetails] = useState<BookingDetails>({ name: '', email: '', phone: '', notes: '' });
    const [done, setDone] = useState(false);
    if (done) return <Pagina step="done"><BookingConfirmation email={details.email || 'ana@example.com'} result={reservada(`${date} ${time}:00`)} /></Pagina>;
    if (time) return (
      <Pagina step="details">
        <BookingDetailsStep value={details} onChange={setDetails} onSubmit={() => setDone(true)} onBack={() => setTime(null)}
          submitting={false} error={null} summary={`${dateLong(date!)}, ${time}`} />
      </Pagina>
    );
    if (date) return (
      <Pagina step="time">
        <BookingTimeStep date={date} slots={SLOTS} loading={false} selected={time} hostTz="Europe/Madrid" guestTz="Europe/Madrid"
          onSelect={setTime} onBack={() => setDate(null)} />
      </Pagina>
    );
    return <Pagina step="date"><BookingDateStep days={DAYS} loading={false} selected={date} onSelect={setDate} /></Pagina>;
  },
};

export const ConQuien: Story = {
  name: 'Con quién',
  render: () => <BookingHostStep hosts={[HOST, { ...HOST, id: 2, display_name: 'Luis Pérez', title: 'CTO', duration_minutes: 45 }]} onSelect={noop} />,
};

export const HoraDesdeOtraZona: Story = {
  name: 'Hora, desde otra zona',
  render: () => (
    <BookingTimeStep date="2026-12-23" slots={['09:00', '10:30', '11:00', '23:30']} loading={false} selected="10:30"
      hostTz="Europe/Madrid" guestTz="America/Argentina/Buenos_Aires" durationMinutes={60} onSelect={noop} onBack={noop} />
  ),
};

export const SiNoSePuedeReservar: Story = {
  name: 'Si no se puede reservar',
  render: () => (
    <BookingDetailsStep value={{ name: 'Ana', email: 'ana@example.com', phone: '', notes: '' }} onChange={noop} onSubmit={noop} onBack={noop}
      submitting={false} error="Esa hora ya no está libre. Elige otra." summary="miércoles, 23 de diciembre, 10:00" emailLocked />
  ),
};

export const Confirmada: Story = {
  render: () => <BookingConfirmation email="ana@example.com" result={reservada('2026-12-23 10:00:00')} />,
};

export const SinHorasLibres: Story = {
  name: 'Sin horas libres',
  render: () => <BookingDateStep days={[]} loading={false} selected={null} onSelect={noop} />,
};

export const Cargando: Story = {
  render: () => (
    <>
      <BookingDateStep days={[]} loading selected={null} onSelect={noop} />
      <BookingTimeStep date="2026-12-23" slots={[]} loading selected={null} hostTz="Europe/Madrid" guestTz="Europe/Madrid" onSelect={noop} onBack={noop} />
    </>
  ),
};
