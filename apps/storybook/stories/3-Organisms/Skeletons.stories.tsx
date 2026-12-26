import type { Meta, StoryObj } from '@storybook/react';
import {
  AudioPlayerSkeleton,
  CardGridSkeleton,
  CareersKanbanSkeleton,
  ChatMessagesSkeleton,
  ContactRecordSkeleton,
  ConversationDetailSkeleton,
  DashboardHomeSkeleton,
  KBBlocksSkeleton,
  ListSkeleton,
  ProfileSkeleton,
  ServiceDetailHeaderSkeleton,
  ServiceDetailSkeleton,
  TableCard,
  TableSkeleton,
  VoiceMetricsSkeleton,
} from '@autonexhub/react';

const meta: Meta<typeof TableSkeleton> = {
  title: '3-Organisms/Skeletons',
  component: TableSkeleton,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Lo que se ve mientras algo carga. Cada uno está hecho con las piezas de lo que vendrá (`Table`, `Card`, `Item`, `Message`), ' +
          'así que al llegar los datos nada cambia de sitio. Los títulos y botones que ya se conocen se escriben desde el principio: solo esperan los datos. ' +
          'Dentro de una tabla que ya tiene su cabecera, `TableRowSkeleton` pinta solo las filas; en una página, `ChartSkeleton` pinta una gráfica suelta.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof TableSkeleton>;

export const Tabla: Story = {
  render: () => (
    <TableCard>
      <TableSkeleton
        rows={4}
        checkboxColumn
        headers={['Conversación', 'Canal', 'Estado', 'Mensajes']}
        template="minmax(0,1fr) 10rem 10rem 8rem"
        aligns={['left', 'left', 'left', 'right']}
      />
    </TableCard>
  ),
};

export const Lista: Story = {
  render: () => (
    <div className="max-w-md">
      <ListSkeleton count={4} />
    </div>
  ),
};

export const Tarjetas: Story = { render: () => <CardGridSkeleton count={2} /> };

export const Mensajes: Story = {
  render: () => (
    <div className="max-w-xl">
      <ChatMessagesSkeleton />
    </div>
  ),
};

export const Reproductor: Story = {
  name: 'Reproductor de audio',
  render: () => (
    <div className="max-w-2xl">
      <AudioPlayerSkeleton />
    </div>
  ),
};

export const Metricas: Story = {
  name: 'Página de métricas',
  render: () => <VoiceMetricsSkeleton kpiCount={6} />,
};

export const Conversacion: Story = {
  name: 'Ficha de una conversación',
  render: () => (
    <div className="max-w-md">
      <ConversationDetailSkeleton channel="voice" />
    </div>
  ),
};

export const Contacto: Story = {
  name: 'Ficha de un contacto',
  render: () => <ContactRecordSkeleton />,
};

export const Servicio: Story = {
  name: 'Ficha de un servicio',
  render: () => (
    <div className="flex flex-col gap-6">
      <ServiceDetailHeaderSkeleton />
      <ServiceDetailSkeleton />
    </div>
  ),
};

export const Perfil: Story = { render: () => <ProfileSkeleton className="max-w-3xl" /> };

export const Conocimiento: Story = {
  name: 'Base de conocimientos',
  render: () => <KBBlocksSkeleton count={3} />,
};

export const Candidaturas: Story = {
  render: () => (
    <div className="flex h-96">
      <CareersKanbanSkeleton />
    </div>
  ),
};

export const Rambo: Story = {
  render: () => (
    <div className="flex h-96">
      <DashboardHomeSkeleton />
    </div>
  ),
};
