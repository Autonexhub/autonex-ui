import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { ArrowDown } from '@phosphor-icons/react';
import {
  Bubble,
  BubbleContent,
  Button,
  Marker,
  MarkerContent,
  Message,
  MessageContent,
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from '@autonexhub/react';

const meta: Meta<typeof MessageScroller> = {
  title: 'Mensajes y Rambo/Message',
  component: MessageScroller,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'La zona con desplazamiento de una conversación. Se queda abajo mientras llegan mensajes, no se mueve si has subido a leer y enseña un botón para volver al final. Cada hijo va en un `MessageScrollerItem`, y todo dentro de un contenedor con alto fijo.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof MessageScroller>;

const FRASES = [
  '¿Qué horario tenéis los sábados?',
  'Los sábados abrimos de 10:00 a 14:00.',
  '¿Y hace falta cita?',
  'Sí. ¿Quieres que te busque un hueco?',
  'Vale, para este sábado.',
  'Tengo libre a las 11:30 y a las 13:00.',
];
const inicial = Array.from({ length: 12 }, (_, i) => ({ id: i, texto: FRASES[i % FRASES.length], nuestro: i % 2 === 1 }));

function Demo() {
  const [mensajes, setMensajes] = useState(inicial);
  return (
    <div className="flex max-w-md flex-col gap-3">
      <div className="h-96">
        <MessageScrollerProvider autoScroll defaultScrollPosition="end">
          <MessageScroller>
            <MessageScrollerViewport>
              <MessageScrollerContent>
                <MessageScrollerItem messageId="hoy">
                  <Marker variant="separator"><MarkerContent>Hoy</MarkerContent></Marker>
                </MessageScrollerItem>
                {mensajes.map((m) => (
                  <MessageScrollerItem key={m.id} messageId={String(m.id)}>
                    <Message align={m.nuestro ? 'end' : 'start'}>
                      <MessageContent>
                        <Bubble variant={m.nuestro ? 'agent' : 'muted'}><BubbleContent>{m.texto}</BubbleContent></Bubble>
                      </MessageContent>
                    </Message>
                  </MessageScrollerItem>
                ))}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton><ArrowDown /><span className="sr-only">Ir al final</span></MessageScrollerButton>
          </MessageScroller>
        </MessageScrollerProvider>
      </div>
      <Button
        variant="outline"
        className="self-start"
        onClick={() => setMensajes((l) => [...l, { id: l.length, texto: FRASES[l.length % FRASES.length], nuestro: l.length % 2 === 1 }])}
      >
        Añadir mensaje
      </Button>
    </div>
  );
}

export const MessageScrollerDefault: Story = { name: 'MessageScroller', render: () => <Demo /> };
