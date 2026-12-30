import type { Meta, StoryObj } from '@storybook/react-vite';
import { WhatsAppPreview, WhatsAppToken } from "@autonexhub/react";

const meta: Meta<typeof WhatsAppPreview> = {
  title: 'Mensajes y Rambo/Message',
  component: WhatsAppPreview,
  tags: ['autodocs'],
  argTypes: {
    header: { control: 'text', description: 'Cabecera opcional en negrita.' },
    footer: { control: 'text', description: 'Pie opcional en gris.' },
    emptyLabel: { control: 'text', description: 'Texto cuando el cuerpo está vacío.' },
    time: { control: 'text', description: 'Hora simulada de la burbuja.' },
    minHeight: { control: 'number' },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Simula el mensaje tal y como lo verá el cliente en WhatsApp. Lleva los colores de WhatsApp, y solo aquí.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof WhatsAppPreview>;

export const WhatsAppPreviewDefault: Story = {
  name: 'WhatsAppPreview: por defecto',
  args: {
    header: 'Cena de Navidad',
    body: 'Hola, te escribimos desde el restaurante para recordarte tu reserva de mañana a las 21:00.',
    footer: 'Responde STOP para no recibir más mensajes',
    buttons: [
      { type: 'QUICK_REPLY', text: 'Confirmar' },
      { type: 'URL', text: 'Ver menú', url: 'https://example.com' },
    ],
  },
};

export const WhatsAppPreviewVacio: Story = {
  name: 'WhatsAppPreview: vacío',
  args: { emptyLabel: 'Escribe el mensaje…' },
};

export const WhatsAppPreviewConTokens: Story = {
  name: 'WhatsAppPreview: con tokens',
  render: () => (
    <WhatsAppPreview
      body={
        <>
          Hola <WhatsAppToken>María</WhatsAppToken>, tu cita es el <WhatsAppToken>12/09</WhatsAppToken>.
        </>
      }
    />
  ),
};
