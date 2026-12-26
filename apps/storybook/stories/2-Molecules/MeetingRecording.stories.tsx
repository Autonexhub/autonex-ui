import type { Meta, StoryObj } from '@storybook/react';
import { MeetingRecordingCard, MeetingRecordingCardSkeleton, TranscriptView } from '@autonexhub/react';

/**
 * Meeting recording — Marta › Talento › candidate › Actividad: a recorded interview with its summary, action items and
 * transcript (asked for when opened, searchable, accents ignored). The summary is third-party markdown rendered safely.
 */
const meta: Meta = { title: '2-Molecules/MeetingRecording', tags: ['autodocs'], parameters: { layout: 'padded' } };
export default meta;
type Story = StoryObj;

const summary = `## Propósito
Conocer la experiencia de la candidata y resolver dudas sobre el puesto.

## Puntos clave
- **Experiencia:** cuatro años con React y TypeScript en una tienda online.
- **Backend:** ha mantenido una API en Node y conoce Postgres. [Ver minuto 12](https://example.com/grabacion)
- **Disponibilidad:** un mes de preaviso.

## Temas
1. Presentación y trayectoria.
2. Un proyecto del que está orgullosa: migrar el proceso de pago sin parar las ventas.
3. Cómo trabaja en equipo y cómo pide ayuda cuando se atasca.
4. Dudas sobre el trabajo en remoto y el horario.`;
const lines = [
  { speaker: 'Ana Ejemplo', text: 'Hola, gracias por venir.', timestamp: '00:00:04' },
  { speaker: 'Ana Ejemplo', text: '¿Me cuentas en qué has trabajado?', timestamp: '00:00:07' },
  { speaker: 'Zoe Ejemplo', text: 'Claro. Los últimos cuatro años programé en React, en una tienda online.', timestamp: '00:00:12' },
  { speaker: 'Ana Ejemplo', text: '¿Y en el backend?', timestamp: '00:00:31' },
  { speaker: 'Zoe Ejemplo', text: 'Mantuve una API en Node con Postgres.', timestamp: '00:00:35' },
];
const base = {
  title: 'Entrevista con Zoe Ejemplo', meta: 'Lunes, 28 de diciembre de 2026 · Ana Ejemplo · 48 min', url: 'https://example.com/grabacion', summary,
  actions: [
    { description: 'Enviar la prueba técnica', assignee: 'Ana Ejemplo', url: 'https://example.com/grabacion?t=10' },
    { description: 'Confirmar el rango salarial', completed: true },
  ],
  labels: { open: 'Abrir en Fathom' },
};

export const Completa: Story = { render: () => <div className="max-w-2xl"><MeetingRecordingCard {...base} loadTranscript={async () => lines} /></div> };
export const SinResumen: Story = { render: () => <div className="max-w-2xl"><MeetingRecordingCard title="Entrevista" meta="Hoy · Ana Ejemplo" loadTranscript={async () => []} /></div> };
export const TranscripcionConError: Story = {
  render: () => <div className="max-w-2xl"><MeetingRecordingCard {...base} summary="Resumen corto." loadTranscript={async () => { throw new Error('sin red'); }} /></div>,
};
export const Movil: Story = { render: () => <div className="w-[340px]"><MeetingRecordingCard {...base} loadTranscript={async () => lines} /></div> };
export const Transcripcion: Story = { render: () => <div className="max-w-2xl"><TranscriptView lines={lines} /></div> };
export const Cargando: Story = { render: () => <div className="max-w-2xl"><MeetingRecordingCardSkeleton /></div> };
