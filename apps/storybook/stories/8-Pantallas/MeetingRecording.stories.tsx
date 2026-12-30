import type { Meta, StoryObj } from '@storybook/react-vite';
import { MeetingRecordingCard, MeetingRecordingCardSkeleton, TranscriptView } from '@autonexhub/react';

const meta: Meta<typeof MeetingRecordingCard> = {
  title: 'Pantallas de Marta/MeetingRecording',
  component: MeetingRecordingCard,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      // Las historias que abren la transcripción o buscan en ella lo hacen también en esta página.
      story: { autoplay: true },
      description: {
        component:
          'Una reunión grabada, con su resumen, sus tareas y la transcripción, que se pide al abrirla. El resumen viene de otro servicio y se pinta con `SafeMarkdown`. Sobre `Card`, `Collapsible`, `Message` y `Bubble`.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof MeetingRecordingCard>;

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
4. Dudas sobre el trabajo en remoto y el horario.

## Siguientes pasos
Hará la prueba técnica esta semana y, si va bien, hablará con el equipo.`;
const lines = [
  { speaker: 'Ana Ejemplo', text: 'Hola, gracias por venir.', timestamp: '00:00:04' },
  { speaker: 'Ana Ejemplo', text: '¿Me cuentas en qué has trabajado?', timestamp: '00:00:07' },
  { speaker: 'Zoe Ejemplo', text: 'Claro. Los últimos cuatro años programé en React, en una tienda online.', timestamp: '00:00:12' },
  { speaker: 'Ana Ejemplo', text: '¿Y en el backend?', timestamp: '00:00:31' },
  { speaker: 'Zoe Ejemplo', text: 'Mantuve una API en Node con Postgres.', timestamp: '00:00:35' },
];

const openTranscript: Story['play'] = ({ canvasElement }) => canvasElement.querySelector<HTMLElement>('[data-slot=collapsible-trigger]')?.click();

export const Completa: Story = {
  name: 'Con la transcripción abierta',
  args: {
    service: 'fathom',
    title: 'Entrevista con Zoe Ejemplo',
    meta: 'Lunes, 28 de diciembre de 2026, con Ana Ejemplo, 48 min',
    url: 'https://example.com/grabacion',
    summary,
    actions: [
      { description: 'Enviar la prueba técnica', assignee: 'Ana Ejemplo', url: 'https://example.com/grabacion?t=10' },
      { description: 'Confirmar el rango salarial', completed: true },
    ],
    loadTranscript: async () => lines,
    labels: { open: 'Abrir en Fathom' },
    className: 'max-w-2xl',
  },
  play: openTranscript,
};

/** Con `size="sm"`, para la columna de una ficha. `headingLevel` pone su título en el nivel que le toque en la página. */
export const Pequena: Story = {
  name: 'En pequeño',
  args: {
    service: 'fathom',
    size: 'sm',
    headingLevel: 2,
    title: 'Entrevista con Zoe Ejemplo',
    meta: 'Lunes, 28 de diciembre de 2026, con Ana Ejemplo, 48 min',
    url: 'https://example.com/grabacion',
    summary: 'Encaja con el puesto: cuatro años con React y una API en Node. Falta la prueba técnica.',
    actions: [{ description: 'Enviar la prueba técnica', assignee: 'Ana Ejemplo' }],
    loadTranscript: async () => lines,
    labels: { open: 'Abrir en Fathom' },
    className: 'max-w-md',
  },
};

export const SinResumen: Story = {
  name: 'Sin resumen',
  args: { title: 'Entrevista con Zoe Ejemplo', meta: 'Hoy, con Ana Ejemplo', loadTranscript: async () => lines, className: 'max-w-2xl' },
};

export const TranscripcionConError: Story = {
  name: 'La transcripción no se carga',
  args: {
    title: 'Entrevista con Zoe Ejemplo',
    meta: 'Hoy, con Ana Ejemplo',
    summary: 'Encaja con el puesto. Falta la prueba técnica.',
    loadTranscript: () => Promise.reject(new Error('sin red')),
    className: 'max-w-2xl',
  },
  play: openTranscript,
};

export const Transcripcion: Story = {
  name: 'Buscar en la transcripción',
  render: () => (
    <div className="grid max-w-4xl gap-8 md:grid-cols-2">
      <TranscriptView lines={lines} />
      <TranscriptView lines={lines} />
    </div>
  ),
  play: ({ canvasElement }) => {
    const words = ['programe', 'vacaciones'];
    canvasElement.querySelectorAll<HTMLInputElement>('input[type=search]').forEach((input, i) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, words[i]);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  },
};

export const Cargando: Story = {
  render: () => (
    <div className="max-w-2xl">
      <MeetingRecordingCardSkeleton />
    </div>
  ),
};
