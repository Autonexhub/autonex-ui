import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import {
  BookingConfirmation, BookingDateStep, BookingDetailsStep, BookingHeader, BookingHostStep, BookingProgress, BookingTimeStep, Card, CardContent,
  type BookingDetails, type BookingHost,
} from '@autonexhub/react';

/**
 * Booking — the steps of a booking page (Marta /agendar/:ref): progress, host header, Fecha → Hora → Tus datos →
 * Confirmada, and the host picker for a shared link. Presentational: the app keeps the state and calls the API.
 * Times are the host's wall time; under each time the guest sees their own when their zone differs.
 * Text comes from `labels` (Spanish by default).
 */
const meta: Meta = { title: '2-Molecules/Booking', tags: ['autodocs'], parameters: { layout: 'padded' } };
export default meta;
type Story = StoryObj;

const HOST: BookingHost = { id: 1, display_name: 'Marta García', title: 'Responsable de selección', duration_minutes: 30, timezone: 'Europe/Madrid' };
const DAYS = ['2026-12-22', '2026-12-23', '2026-12-28', '2026-12-29', '2027-01-04'].map((date) => ({ date }));
const SLOTS = ['09:00', '09:30', '10:00', '11:30', '12:00', '16:00', '16:30'];
const Shell = ({ children }: { children: React.ReactNode }) => (
  <Card className="mx-auto max-w-lg"><CardContent className="space-y-6 p-6">{children}</CardContent></Card>
);

export const Recorrido: Story = {
  render: function Flow() {
    const [date, setDate] = useState<string | null>(null);
    const [time, setTime] = useState<string | null>(null);
    const [details, setDetails] = useState<BookingDetails>({ name: '', email: '', phone: '', notes: '' });
    const [done, setDone] = useState(false);
    const step = done ? 'done' : time ? 'details' : date ? 'time' : 'date';
    return (
      <Shell>
        <BookingHeader host={HOST} positionTitle="Account Executive" />
        <BookingProgress step={step} />
        {step === 'date' && <BookingDateStep days={DAYS} loading={false} selected={date} onSelect={setDate} />}
        {step === 'time' && <BookingTimeStep date={date!} slots={SLOTS} loading={false} selected={time} hostTz="Europe/Madrid" guestTz="Europe/Madrid"
          onSelect={setTime} onBack={() => setDate(null)} />}
        {step === 'details' && <BookingDetailsStep value={details} onChange={setDetails} onSubmit={() => setDone(true)} onBack={() => setTime(null)}
          submitting={false} error={null} summary={`${date} · ${time}`} />}
        {step === 'done' && <BookingConfirmation email={details.email || 'ana@example.com'} positionTitle="Account Executive"
          result={{ meeting: { scheduled_at: `${date} ${time}:00`, duration_minutes: 30, timezone: 'Europe/Madrid', host_name: HOST.display_name,
            google_meet_link: 'https://meet.google.com/abc-defg-hij' }, manage_url: '#' }} />}
      </Shell>
    );
  },
};

/** Reunión de 1 h (entrevista técnica): horas cada 30 min, cada una dice hasta cuándo dura. */
export const HoraReunionDeUnaHora: Story = {
  render: () => <Shell><BookingTimeStep date="2026-12-23" slots={['09:00', '10:30', '11:00', '11:30', '12:00', '12:30', '16:00', '16:30']} loading={false}
    selected="10:30" hostTz="Europe/Madrid" guestTz="Europe/Madrid" durationMinutes={60} onSelect={() => {}} onBack={() => {}} /></Shell>,
};

/** 1 h y el invitado en otra zona: las dos horas con su final. */
export const HoraDeUnaHoraEnOtraZona: Story = {
  render: () => <Shell><BookingTimeStep date="2026-12-23" slots={['09:00', '10:30', '11:00', '23:30']} loading={false} selected={null}
    hostTz="Europe/Madrid" guestTz="America/Argentina/Buenos_Aires" durationMinutes={60} onSelect={() => {}} onBack={() => {}} /></Shell>,
};

export const HoraDelInvitadoEnOtraZona: Story = {
  render: () => <Shell><BookingTimeStep date="2026-12-23" slots={SLOTS} loading={false} selected="10:00" hostTz="Europe/Madrid"
    guestTz="America/Argentina/Buenos_Aires" onSelect={() => {}} onBack={() => {}} /></Shell>,
};

export const Cargando: Story = {
  render: () => <Shell><BookingDateStep days={[]} loading selected={null} onSelect={() => {}} />
    <BookingTimeStep date="2026-12-23" slots={[]} loading selected={null} hostTz="Europe/Madrid" guestTz="Europe/Madrid" onSelect={() => {}} onBack={() => {}} /></Shell>,
};

export const SinHorasLibres: Story = {
  render: () => <Shell><BookingDateStep days={[]} loading={false} selected={null} onSelect={() => {}} /></Shell>,
};

export const ErrorAlReservar: Story = {
  render: () => <Shell><BookingDetailsStep value={{ name: 'Ana', email: 'ana@example.com', phone: '', notes: '' }} onChange={() => {}} onSubmit={() => {}}
    onBack={() => {}} submitting={false} error="Esa hora ya no está libre. Elige otra." summary="miércoles, 23 de diciembre · 10:00" emailLocked /></Shell>,
};

export const ElegirConQuien: Story = {
  render: () => <Shell><BookingHostStep hosts={[HOST, { ...HOST, id: 2, display_name: 'Luis Pérez', title: 'CTO', duration_minutes: 45 }]} onSelect={() => {}} /></Shell>,
};

export const SinVideollamada: Story = {
  render: () => <Shell><BookingConfirmation email="ana@example.com" result={{ meeting: { scheduled_at: '2026-12-23 10:00:00', duration_minutes: 30,
    timezone: 'Europe/Madrid', host_name: 'Marta García', google_meet_link: null } }} /></Shell>,
};

export const EnCatalan: Story = {
  render: () => <Shell><BookingHeader host={HOST} labels={{ meeting: 'Reunió', minutes: (n) => `${n} min`, videoCall: 'Videotrucada', hostTimezone: (c) => `Hores en hora de ${c}` }} />
    <BookingProgress step="time" labels={{ steps: { date: 'Data', time: 'Hora', details: 'Les teves dades', done: 'Confirmada' } }} /></Shell>,
};
