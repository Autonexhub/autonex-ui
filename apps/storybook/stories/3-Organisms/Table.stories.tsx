import type { Meta, StoryObj } from '@storybook/react';
import {
  Badge,
  ChannelBadge,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
  Table,
  TableBody,
  TableCaption,
  TableCard,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@autonexhub/react';

const meta: Meta<typeof Table> = {
  title: '3-Organisms/Table',
  component: Table,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'La tabla de shadcn/ui, sin cambios. En una página va dentro de `TableCard`, que le pone el marco y alinea sus extremos con el título; dentro de una tarjeta o ventana que ya tiene margen, `className={flushTable}`. ' +
          'Los números van a la derecha con `tabular-nums`. Para un listado de verdad (ordenar, elegir filas, cargando, vacío y móvil) está `ResponsiveList`.',
      },
    },
  },
  decorators: [
    (Story) => (
      <TableCard>
        <Story />
      </TableCard>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof Table>;

const conversations = [
  { id: 1, title: 'Invitado a piscina exterior', contact: 'Recepción Can Dragó', channel: 'voice' as const, solved: true, messages: 7, time: '30 ago, 00:12' },
  { id: 2, title: 'Consulta consigna y teléfono', contact: 'Recepción Can Dragó', channel: 'whatsapp' as const, solved: true, messages: 8, time: '29 ago, 19:59' },
  { id: 3, title: 'Horario y precio piscina', contact: 'María López', channel: 'instagram' as const, solved: false, messages: 28, time: '29 ago, 16:13' },
];

export const Conversaciones: Story = {
  render: () => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Conversación</TableHead>
          <TableHead>Canal</TableHead>
          <TableHead>Estado</TableHead>
          <TableHead className="text-right">Mensajes</TableHead>
          <TableHead>Hora</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {conversations.map((c) => (
          <TableRow key={c.id}>
            <TableCell>
              <div className="font-medium">{c.title}</div>
              <div className="text-muted-foreground">{c.contact}</div>
            </TableCell>
            <TableCell>
              <ChannelBadge channel={c.channel} />
            </TableCell>
            <TableCell>
              <Badge variant={c.solved ? 'success' : 'warning'}>{c.solved ? 'Resuelta' : 'Esperando agente'}</Badge>
            </TableCell>
            <TableCell className="text-right tabular-nums">{c.messages}</TableCell>
            <TableCell className="text-muted-foreground">{c.time}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
};

export const ConTotales: Story = {
  name: 'Con totales y pie',
  render: () => (
    <Table>
      <TableCaption className="mb-4">Conversaciones de octubre por canal</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Canal</TableHead>
          <TableHead className="text-right">Conversaciones</TableHead>
          <TableHead className="text-right">Resueltas</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody className="tabular-nums">
        <TableRow><TableCell>Teléfono</TableCell><TableCell className="text-right">128</TableCell><TableCell className="text-right">117</TableCell></TableRow>
        <TableRow><TableCell>WhatsApp</TableCell><TableCell className="text-right">342</TableCell><TableCell className="text-right">329</TableCell></TableRow>
        <TableRow><TableCell>Instagram</TableCell><TableCell className="text-right">61</TableCell><TableCell className="text-right">54</TableCell></TableRow>
      </TableBody>
      <TableFooter className="tabular-nums">
        <TableRow><TableCell>Total</TableCell><TableCell className="text-right">531</TableCell><TableCell className="text-right">500</TableCell></TableRow>
      </TableFooter>
    </Table>
  ),
};

export const Vacia: Story = {
  name: 'Vacía',
  render: () => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nombre</TableHead>
          <TableHead>Correo</TableHead>
          <TableHead>Rol</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell colSpan={3}>
            <Empty>
              <EmptyHeader>
                <EmptyTitle>Sin resultados</EmptyTitle>
                <EmptyDescription>Prueba con otros filtros.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  ),
};
