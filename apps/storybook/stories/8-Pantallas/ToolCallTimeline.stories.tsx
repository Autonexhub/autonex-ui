import type { Meta, StoryObj } from '@storybook/react-vite';
import { ToolCallTimeline } from '@autonexhub/react';

const meta: Meta<typeof ToolCallTimeline> = {
  title: 'Pantallas de Marta/FindingCard',
  component: ToolCallTimeline,
  tags: ['autodocs'],
  parameters: {
    docs: {
      story: { autoplay: true },
      description: {
        component:
          'Lo que ha hecho el agente durante la llamada, en palabras. Al abrir un paso se ve la herramienta, lo que envió y lo que recibió; la hora salta a ese segundo del audio (`onSeek`). La app puede dar su propia frase con `labels.step`. Sobre `Trace` y `CodeBlock`.',
      },
    },
  },
  decorators: [(S) => <div className="w-full max-w-lg"><S /></div>],
};
export default meta;

export const ToolCallTimelinePasos: StoryObj<typeof ToolCallTimeline> = {
  name: 'ToolCallTimeline',
  args: {
    onSeek: () => {},
    calls: [
      { name: 'kb_search', tOffsetS: 5.1, durationMs: 320, input: { query: 'horario piscina' }, output: { blocks: 2 } },
      { name: 'consultar_disponibilidad', tOffsetS: 13.4, durationMs: 1840, input: { fecha: '2026-11-27', hora: 19 }, output: '{"libre": true}' },
      { name: 'create_booking', tOffsetS: 41.2, durationMs: 10200, error: 'timeout', input: { court: 2 } },
    ],
  },
  play: ({ canvasElement }) => canvasElement.querySelectorAll<HTMLElement>('[data-slot=trace-collapsible-trigger]')[2]?.click(),
};
