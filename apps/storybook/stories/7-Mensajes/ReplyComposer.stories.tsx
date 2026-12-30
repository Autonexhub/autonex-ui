import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { ClockIcon, LightningIcon, MagicWandIcon } from '@phosphor-icons/react';
import {
  Alert,
  AlertDescription,
  AlertTitle,
  InputGroupButton,
  ReplyComposer,
  type ReplyComposerProps,
  type ReplyMode,
} from '@autonexhub/react';

const meta: Meta<typeof ReplyComposer> = {
  title: 'Mensajes y Rambo/Message',
  component: ReplyComposer,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'La caja para responder a un cliente o dejar una nota al equipo. La nota va en ámbar, aquí y en el hilo, y siempre dice quién lo va a leer. Se manda con Enter, y Mayúsculas+Enter salta de línea. Va fija debajo de los mensajes, detrás de una línea (`border-t px-6 py-4`), como en «Avisos y ventanas/Sheet: detalle de una fila».',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof ReplyComposer>;

function Box({ start = 'reply', ...props }: Partial<ReplyComposerProps> & { start?: ReplyMode }) {
  const [text, setText] = useState('');
  const [mode, setMode] = useState(start);
  return (
    <div className="w-[512px] max-w-full">
      <ReplyComposer value={text} onValueChange={setText} mode={mode} onModeChange={setMode} onSend={() => setText('')} {...props} />
    </div>
  );
}

/** Las ayudas para responder (`tools`) se quitan solas al pasar a nota. */
export const ReplyComposerRespuestaONota: Story = {
  name: 'ReplyComposer: respuesta o nota',
  render: () => (
    <Box
      to={{ name: 'Anna Puig', channel: 'whatsapp', from: '930 000 100' }}
      tools={
        <>
          <InputGroupButton size="sm">
            <LightningIcon data-icon="inline-start" /> Respuestas guardadas
          </InputGroupButton>
          <InputGroupButton size="sm">
            <MagicWandIcon data-icon="inline-start" className="text-ai" /> Sugerir con IA
          </InputGroupButton>
        </>
      }
    />
  ),
};

/** Una llamada no se responde: sin `onModeChange`, solo se puede dejar una nota. */
export const ReplyComposerEnUnaLlamada: Story = {
  name: 'ReplyComposer: en una llamada, solo nota',
  render: () => <Box start="note" onModeChange={undefined} />,
};

/** Si ahora no se le puede escribir, sale por qué en lugar de la caja (`blocked`). La nota sigue a mano. */
export const ReplyComposerSinPoderResponder: Story = {
  name: 'ReplyComposer: ahora no se puede responder',
  render: () => (
    <Box
      to={{ name: 'Anna Puig', channel: 'whatsapp' }}
      blocked={
        <Alert variant="warning">
          <ClockIcon weight="fill" />
          <AlertTitle>Han pasado 24 horas</AlertTitle>
          <AlertDescription>WhatsApp no deja escribirle hasta que él vuelva a hacerlo.</AlertDescription>
        </Alert>
      }
    />
  ),
};
