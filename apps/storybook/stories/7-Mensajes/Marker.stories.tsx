import type { Meta, StoryObj } from '@storybook/react';
import { Marker, MarkerContent, MarkerIcon, Spinner } from '@autonexhub/react';
import { CheckCircle, Headset } from '@phosphor-icons/react';

const meta: Meta<typeof Marker> = {
  title: 'Mensajes y Rambo/Message',
  component: Marker,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Aviso dentro de una conversación que no es un mensaje: un cambio de día, que entra una persona del equipo o que el asistente está pensando.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Marker>;

export const MarkerVariantes: Story = {
  name: 'Marker: variantes',
  render: () => (
    <div className="flex w-96 flex-col gap-8">
      <Marker>
        <MarkerIcon><CheckCircle /></MarkerIcon>
        <MarkerContent>Cita reservada para el martes a las 17:30</MarkerContent>
      </Marker>
      <Marker variant="separator"><MarkerContent>Hoy</MarkerContent></Marker>
      <Marker variant="border">
        <MarkerIcon><Headset /></MarkerIcon>
        <MarkerContent>Una persona del equipo ha entrado en la conversación</MarkerContent>
      </Marker>
    </div>
  ),
};

export const MarkerEnCurso: Story = {
  name: 'Marker: en curso',
  render: () => (
    <div className="flex w-96 flex-col gap-8">
      <Marker role="status">
        <MarkerIcon><Spinner aria-hidden /></MarkerIcon>
        <MarkerContent>Buscando huecos en la agenda</MarkerContent>
      </Marker>
      <Marker role="status"><MarkerContent className="shimmer">Pensando…</MarkerContent></Marker>
    </div>
  ),
};
