import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge, Bubble, BubbleContent, Marker, MarkerContent, MarkerIcon, Message, MessageContent, Spinner } from '@autonexhub/react';
import { HeadsetIcon, PhoneDisconnectIcon, PhoneIcon, WarningCircleIcon, WrenchIcon } from '@phosphor-icons/react';

const meta: Meta<typeof Marker> = {
  title: 'Mensajes y Rambo/Message',
  component: Marker,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Lo que pasa en una conversación y no es un mensaje: un cambio de día, el inicio y el fin de una llamada, lo que hace el agente o que entra una persona del equipo.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Marker>;

/**
 * Empieza y acaba con su icono, y el fin dice lo que duró. Lo que hace el agente va en una etiqueta cerrada, de su lado;
 * el motivo, al lado en gris. Si falla, en rojo.
 */
export const MarkerLlamada: Story = {
  name: 'Marker: una llamada',
  render: () => (
    <div className="flex w-96 flex-col gap-5">
      <Marker variant="separator">
        <MarkerIcon><PhoneIcon /></MarkerIcon>
        <MarkerContent>Inicio de la llamada, hoy a las 10:15</MarkerContent>
      </Marker>
      <Message>
        <MessageContent><Bubble variant="muted"><BubbleContent>¿Me apuntas a la clase del jueves?</BubbleContent></Bubble></MessageContent>
      </Message>
      <Marker className="justify-end">
        <Badge variant="destructive"><WarningCircleIcon data-icon="inline-start" /> Ha intentado reservar</Badge>
      </Marker>
      <Marker className="justify-end">
        <Badge variant="outline"><WrenchIcon data-icon="inline-start" /> Ha reservado</Badge>
      </Marker>
      <Message align="end">
        <MessageContent><Bubble variant="agent"><BubbleContent>Hecho, el jueves a las 19:00.</BubbleContent></Bubble></MessageContent>
      </Message>
      <Marker className="justify-end">
        <Badge variant="outline"><HeadsetIcon data-icon="inline-start" /> Ha pasado la llamada</Badge>
        <MarkerContent>Pregunta por una factura</MarkerContent>
      </Marker>
      <Marker variant="separator">
        <MarkerIcon><PhoneDisconnectIcon /></MarkerIcon>
        <MarkerContent>Fin de la llamada, 1:30</MarkerContent>
      </Marker>
    </div>
  ),
};

export const MarkerOtros: Story = {
  name: 'Marker: otros avisos',
  render: () => (
    <div className="flex w-96 flex-col gap-8">
      <Marker variant="separator"><MarkerContent>Hoy</MarkerContent></Marker>
      <Marker variant="border">
        <MarkerIcon><HeadsetIcon /></MarkerIcon>
        <MarkerContent>Una persona del equipo ha entrado en la conversación</MarkerContent>
      </Marker>
      <Marker role="status">
        <MarkerIcon><Spinner aria-hidden /></MarkerIcon>
        <MarkerContent>Buscando huecos en la agenda</MarkerContent>
      </Marker>
      <Marker role="status"><MarkerContent className="shimmer">Pensando…</MarkerContent></Marker>
    </div>
  ),
};
