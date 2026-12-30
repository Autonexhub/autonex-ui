import type { Meta, StoryObj } from '@storybook/react-vite';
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
  TimeGridSkeleton,
  VoiceMetricsSkeleton,
} from '@autonexhub/react';

const meta: Meta<typeof TableSkeleton> = {
  title: 'Avisos y ventanas/Skeleton',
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

export const SkeletonsTabla: Story = {
  name: 'Skeletons: tabla',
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

export const SkeletonsLista: Story = {
  name: 'Skeletons: lista',
  render: () => (
    <div className="max-w-md">
      <ListSkeleton count={4} />
    </div>
  ),
};

export const SkeletonsTarjetas: Story = { name: 'Skeletons: tarjetas', render: () => <CardGridSkeleton count={2} /> };

export const SkeletonsRejilla: Story = {
  name: 'Skeletons: rejilla horaria',
  render: () => <TimeGridSkeleton columns={5} />,
};

export const SkeletonsMensajes: Story = {
  name: 'Skeletons: mensajes',
  render: () => (
    <div className="max-w-xl">
      <ChatMessagesSkeleton />
    </div>
  ),
};

export const SkeletonsReproductor: Story = {
  name: 'Skeletons: reproductor de audio',
  render: () => (
    <div className="max-w-2xl">
      <AudioPlayerSkeleton />
    </div>
  ),
};

export const SkeletonsMetricas: Story = {
  name: 'Skeletons: página de métricas',
  render: () => <VoiceMetricsSkeleton kpiCount={6} />,
};

export const SkeletonsConversacion: Story = {
  name: 'Skeletons: ficha de una conversación',
  render: () => (
    <div className="max-w-md">
      <ConversationDetailSkeleton channel="voice" />
    </div>
  ),
};

export const SkeletonsContacto: Story = {
  name: 'Skeletons: ficha de un contacto',
  // Trae los márgenes de la página, como `RecordColumns`.
  parameters: { layout: 'fullscreen' },
  render: () => <ContactRecordSkeleton />,
};

export const SkeletonsServicio: Story = {
  name: 'Skeletons: ficha de un servicio',
  render: () => (
    <div className="flex flex-col gap-6">
      <ServiceDetailHeaderSkeleton />
      <ServiceDetailSkeleton />
    </div>
  ),
};

export const SkeletonsPerfil: Story = { name: 'Skeletons: perfil', render: () => <ProfileSkeleton className="max-w-3xl" /> };

export const SkeletonsConocimiento: Story = {
  name: 'Skeletons: base de conocimientos',
  render: () => <KBBlocksSkeleton count={3} />,
};

export const SkeletonsCandidaturas: Story = {
  name: 'Skeletons: candidaturas',
  render: () => (
    <div className="flex h-96">
      <CareersKanbanSkeleton />
    </div>
  ),
};

export const SkeletonsRambo: Story = {
  name: 'Skeletons: Rambo',
  render: () => (
    <div className="flex h-96">
      <DashboardHomeSkeleton />
    </div>
  ),
};
