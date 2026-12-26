import type { Meta, StoryObj } from '@storybook/react';
import { CalendarBlankIcon, ChatCircleIcon, VideoCameraIcon } from '@phosphor-icons/react';
import { Button, IntegrationCard, IntegrationCardSkeleton, IntegrationDetailHeader, IntegrationPrompt } from '@autonexhub/react';

const meta: Meta = {
  title: '2-Molecules/Integrations',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Los servicios externos que se conectan a Autonex. Cada uno tiene tres estados: «Conectado», «Sin conectar» y «Error»; la cuenta, la última sincronización, quién lo gestiona o el motivo del error van en gris debajo. Sobre `Item`.',
      },
    },
  },
};
export default meta;
type Story = StoryObj;
const noop = () => {};

export const Catalogo: Story = {
  name: 'Catálogo',
  render: () => (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <IntegrationCard name="Fathom" description="Graba tus reuniones y trae resumen y transcripción a cada candidato." icon={<VideoCameraIcon />}
        state="connected" account="ana@example.com" meta="Sincronizado hace 12 min" onOpen={noop} />
      <IntegrationCard name="Google Calendar" description="Tus reuniones en tu calendario y tus huecos libres para reservar." icon={<CalendarBlankIcon />}
        state="disconnected" onOpen={noop} />
      <IntegrationCard name="WhatsApp" description="Números de WhatsApp Business de tu organización." icon={<ChatCircleIcon />}
        state="error" error="El acceso caducó el 20 de diciembre. Vuelve a conectar." onOpen={noop} />
    </div>
  ),
};

export const Cargando: Story = {
  render: () => <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((i) => <IntegrationCardSkeleton key={i} />)}</div>,
};

export const CabeceraDePagina: Story = {
  name: 'Cabecera de su página',
  render: () => (
    <IntegrationDetailHeader name="Fathom" description="Graba tus reuniones y trae resumen, tareas y transcripción a la ficha de cada candidato."
      icon={<VideoCameraIcon />} state="connected" account="ana@example.com"
      actions={<><Button variant="outline" size="sm">Probar conexión</Button><Button variant="outline" size="sm">Desconectar</Button></>} />
  ),
};

export const AvisoParaConectar: Story = {
  name: 'Aviso para conectar',
  render: () => (
    <IntegrationPrompt icon={<VideoCameraIcon />} title="Conecta Fathom para ver aquí las entrevistas grabadas"
      description="Resumen, tareas y transcripción de cada entrevista, en la actividad del candidato." actionLabel="Conectar Fathom" onAction={noop} />
  ),
};
