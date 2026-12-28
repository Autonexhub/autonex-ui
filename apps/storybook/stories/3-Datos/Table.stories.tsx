import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import {
  Badge,
  ChannelBadge,
  RowToggle,
  SortableGroup,
  SortableGroups,
  SortableHandle,
  SortableItem,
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
  title: 'Datos/Table',
  component: Table,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'La tabla de shadcn/ui, sin cambios. En una página va dentro de `TableCard`, que le pone el marco y alinea sus extremos con el título; dentro de una tarjeta o ventana que ya tiene margen, `className={flushTable}`. Si es más ancha que la página, la primera columna se queda quieta con `stickyRow` en la fila y `stickyCell` en la celda, como en «Pantallas de Marta/Finance». ' +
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
  { id: 1, title: 'Invitado a piscina exterior', contact: 'Lucía Martín', channel: 'voice' as const, solved: true, messages: 7, time: '30 ago, 00:12' },
  { id: 2, title: 'Consulta consigna y teléfono', contact: 'Lucía Martín', channel: 'whatsapp' as const, solved: true, messages: 8, time: '29 ago, 19:59' },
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

const STATUS = {
  pendiente: { label: 'Pendiente', variant: 'warning' },
  curso: { label: 'En progreso', variant: 'info' },
  hecha: { label: 'Resuelta', variant: 'success' },
} as const;
type Status = keyof typeof STATUS;

const INCIDENTS: Record<string, { title: string; contact: string; due: string }> = {
  'INC-12': { title: 'Cambio de cita del jueves', contact: 'Ana López', due: 'hoy' },
  'INC-15': { title: 'Factura duplicada', contact: 'Luis Gil', due: 'mañana' },
  'INC-18': { title: 'La puerta de la piscina no abre con la pulsera', contact: 'Berta Soler', due: '4 dic' },
  'INC-9': { title: 'Resultados sin recibir', contact: 'Marta Ruiz', due: '2 dic' },
  'INC-3': { title: 'Devolución de la matrícula', contact: 'Carlos Ruiz', due: '28 nov' },
};

function Grouped() {
  const [groups, setGroups] = useState<Record<Status, string[]>>({ pendiente: ['INC-12', 'INC-15', 'INC-18'], curso: ['INC-9'], hecha: ['INC-3'] });
  const [folded, setFolded] = useState<Status[]>(['hecha']);
  const move = (id: string, status: Status, before: string | null) => {
    const next = Object.fromEntries(Object.entries(groups).map(([key, ids]) => [key, ids.filter((other) => other !== id)])) as typeof groups;
    next[status].splice(before === null ? next[status].length : next[status].indexOf(before), 0, id);
    setGroups(next);
  };
  return (
    <SortableGroups groups={groups} onMove={move} groupLabel={(status) => STATUS[status].label}>
      {(shown, dragged) => (
        <Table aria-label="Incidencias">
          <TableHeader>
            <TableRow>
              <TableHead className="w-12"><span className="sr-only">Mover</span></TableHead>
              <TableHead>Incidencia</TableHead>
              <TableHead className="text-right">Vence</TableHead>
            </TableRow>
          </TableHeader>
          {(Object.keys(STATUS) as Status[]).map((status) => {
            const open = !folded.includes(status);
            return (
              <SortableGroup key={status} id={status}>
                <TableBody className="border-b last:border-b-0">
                  <TableRow className="bg-muted hover:bg-muted has-aria-expanded:bg-muted">
                    <TableHead scope="rowgroup" colSpan={3}>
                      <RowToggle open={open} onClick={() => setFolded(open ? [...folded, status] : folded.filter((s) => s !== status))}>
                        <Badge variant={STATUS[status].variant}>{STATUS[status].label}</Badge>
                        <span className="font-normal text-muted-foreground tabular-nums">{shown[status].length}</span>
                      </RowToggle>
                    </TableHead>
                  </TableRow>
                  {open && shown[status].length === 0 && (
                    <TableRow className="hover:bg-transparent">
                      <TableCell colSpan={3} className="text-muted-foreground">{dragged ? 'Suelta aquí' : 'Sin incidencias'}</TableCell>
                    </TableRow>
                  )}
                  {open && shown[status].map((id) => (
                    <SortableItem key={id} id={id}>
                      <TableRow>
                        <TableCell><SortableHandle label={`Mover ${id}`} /></TableCell>
                        <TableCell className="whitespace-normal">
                          <div className="font-medium">{INCIDENTS[id].title}</div>
                          <div className="text-muted-foreground">{id}, {INCIDENTS[id].contact}</div>
                        </TableCell>
                        <TableCell className="text-right text-muted-foreground">{INCIDENTS[id].due}</TableCell>
                      </TableRow>
                    </SortableItem>
                  ))}
                </TableBody>
              </SortableGroup>
            );
          })}
        </Table>
      )}
    </SortableGroups>
  );
}

/** Lo mismo que en un tablero, con `SortableGroups`: la fila se arrastra de un grupo a otro. Con el ratón se coge de cualquier parte; con el dedo y con el teclado, del asa. Un grupo plegado también la recibe. */
export const PorGrupos: Story = {
  name: 'Por grupos, con filas que se arrastran',
  render: () => <Grouped />,
};
