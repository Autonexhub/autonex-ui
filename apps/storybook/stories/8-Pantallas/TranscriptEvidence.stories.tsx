import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { FindingCard, TranscriptEvidence } from '@autonexhub/react';

const meta: Meta<typeof TranscriptEvidence> = {
  title: 'Pantallas de Marta/FindingCard',
  component: TranscriptEvidence,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'La transcripción de una llamada como una conversación. Los turnos con un hallazgo lo dicen junto al nombre; el elegido (`highlightIndex`) se marca y se lleva a la vista, y la hora de cada turno salta a ese segundo del audio (`onSeek`). Con lo que duró (`duration`), se ve dónde empieza y dónde acaba. Sobre `MessageScroller`, `Message` y `Bubble`.',
      },
    },
  },
};
export default meta;

const TURNS = [
  { index: 0, role: 'assistant', text: 'Hola, soy Marta, del club. ¿En qué te ayudo?', t: 0.8 },
  { index: 1, role: 'user', text: 'Quería reservar pista de pádel para el jueves.', t: 4.2 },
  { index: 2, role: 'assistant', text: 'Claro, ¿a qué hora?', t: 7.9 },
  { index: 3, role: 'user', text: 'A las siete de la tarde.', t: 10.4 },
  { index: 4, role: 'assistant', text: 'Un momento, lo compruebo.', t: 13.1 },
  { index: 5, role: 'assistant', text: 'Un momento, lo vuelvo a comprobar.', t: 41.5 },
  { index: 6, role: 'user', text: '¿Sigue ahí?', t: 52 },
  { index: 7, role: 'system', text: 'Llamada pasada a recepción' },
  { index: 8, role: 'agent', text: 'Hola, te atiende recepción.', t: 60.3 },
];
const FINDINGS = [
  { code: 'A13', label: 'Repite la misma consulta', severity: 'high', quote: 'Un momento, lo vuelvo a comprobar.', turn: 5, t: 41.5 },
  { code: 'T01', label: 'Pasa a una persona', severity: 'low', quote: 'Hola, te atiende recepción.', turn: 8, t: 60.3 },
];

export const TranscriptEvidenceConHallazgos: StoryObj<typeof TranscriptEvidence> = {
  name: 'TranscriptEvidence',
  render: function ConHallazgos() {
    const [active, setActive] = useState(5);
    return (
      <div className="grid gap-6 md:grid-cols-2">
        <div className="flex flex-col gap-4">
          {FINDINGS.map((f) => (
            <FindingCard
              key={f.code}
              patternCode={f.code}
              patternLabel={f.label}
              severity={f.severity}
              quote={f.quote}
              tOffsetS={f.t}
              active={active === f.turn}
              onGoTo={() => setActive(f.turn)}
            />
          ))}
        </div>
        <TranscriptEvidence turns={TURNS} duration={74} highlightIndex={active} highlightIndexes={FINDINGS.map((f) => f.turn)} onSeek={() => {}} maxHeight={420} />
      </div>
    );
  },
};
