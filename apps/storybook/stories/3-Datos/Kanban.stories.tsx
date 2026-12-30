import { useState, type ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Empty,
  EmptyDescription,
  KanbanBoard,
  KanbanCard,
  KanbanCardSection,
  KanbanColumn,
  KanbanColumnTitle,
  SortableGroup,
  SortableGroups,
  SortableItem,
} from '@autonexhub/react';

const meta: Meta = {
  title: 'Datos/Kanban',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: `
El tablero de Negocios, Tareas, Candidatos e Incidencias. Las tarjetas se arrastran de una columna a otra, y dentro de la
suya si el orden se pone a mano. Con \`fixedOrder\`, el orden lo pone la página (por fecha, por prioridad) y solo cambian de
columna.

\`\`\`tsx
<SortableGroups
  groups={{ pendiente: [1, 2], curso: [3], hecha: [] }}
  groupLabel={(status) => STATUS[status].label}
  onMove={(id, status, before) => save(id, status, before)}
  overlay={(id) => <IncidentCard incident={byId[id]} />}
>
  {(groups, dragged) => (
    <KanbanBoard>
      {STATUSES.map((status) => (
        <SortableGroup key={status} id={status}>
          <KanbanColumn title={…}>
            {groups[status].map((id) => (
              <SortableItem key={id} id={id}>
                <IncidentCard incident={byId[id]} onClick={() => open(id)} />
              </SortableItem>
            ))}
          </KanbanColumn>
        </SortableGroup>
      ))}
    </KanbanBoard>
  )}
</SortableGroups>
\`\`\`

\`onMove\` dice en qué columna queda y delante de cuál (\`null\`, al final). Si devuelve la promesa de guardarlo y falla, la
tarjeta vuelve a su sitio.
`,
      },
    },
  },
};
export default meta;

function Card({ title, sub, ...props }: ComponentProps<typeof KanbanCard> & { title: string; sub: string }) {
  return (
    <KanbanCard {...props}>
      <KanbanCardSection><p className="text-sm font-medium">{title}</p></KanbanCardSection>
      <KanbanCardSection><p className="text-xs text-muted-foreground">{sub}</p></KanbanCardSection>
    </KanbanCard>
  );
}

const COLUMNS = {
  pendiente: { label: 'Pendiente', variant: 'warning' },
  curso: { label: 'En progreso', variant: 'info' },
  hecha: { label: 'Resuelta', variant: 'success' },
} as const;
type Column = keyof typeof COLUMNS;

const INCIDENTS: Record<string, { title: string; sub: string }> = {
  cita: { title: 'Cambio de cita del jueves', sub: 'Ana López, WhatsApp' },
  factura: { title: 'Factura duplicada', sub: 'Luis Gil, llamada' },
  piscina: { title: 'La puerta de la piscina no abre con la pulsera', sub: 'Berta Soler, Web' },
  resultados: { title: 'Resultados sin recibir', sub: 'Marta Ruiz, Web' },
};

function Incidents() {
  const [groups, setGroups] = useState<Record<Column, string[]>>({ pendiente: ['cita', 'factura', 'piscina'], curso: ['resultados'], hecha: [] });
  const [open, setOpen] = useState('cita');
  const move = (id: string, column: Column, before: string | null) => {
    const next = Object.fromEntries(Object.entries(groups).map(([key, ids]) => [key, ids.filter((other) => other !== id)])) as typeof groups;
    next[column].splice(before === null ? next[column].length : next[column].indexOf(before), 0, id);
    setGroups(next);
  };
  return (
    <div className="flex h-[520px] flex-col">
      <SortableGroups groups={groups} onMove={move} groupLabel={(column) => COLUMNS[column].label} overlay={(id) => <Card {...INCIDENTS[id]} />}>
        {(shown, dragged) => (
          <KanbanBoard>
            {(Object.keys(COLUMNS) as Column[]).map((column) => (
              <SortableGroup key={column} id={column}>
                <KanbanColumn
                  aria-label={COLUMNS[column].label}
                  title={<KanbanColumnTitle {...COLUMNS[column]} />}
                  count={shown[column].length}
                  footer={column === 'pendiente' && '1 urgente'}
                >
                  {shown[column].length === 0 && (
                    <Empty className="border p-6"><EmptyDescription>{dragged ? 'Suelta aquí' : 'Sin incidencias'}</EmptyDescription></Empty>
                  )}
                  {shown[column].map((id) => (
                    <SortableItem key={id} id={id}>
                      <Card {...INCIDENTS[id]} selected={id === open} onClick={() => setOpen(id)} />
                    </SortableItem>
                  ))}
                </KanbanColumn>
              </SortableGroup>
            ))}
          </KanbanBoard>
        )}
      </SortableGroups>
    </div>
  );
}

/** Arrastra una tarjeta: las demás le hacen sitio y su hueco se queda atenuado. Con el teclado, espacio la coge, las flechas la llevan y espacio la suelta; Intro la abre. */
export const Board: StoryObj = {
  name: 'Tablero',
  render: () => <Incidents />,
};

const many = ['Nuevo', 'Contactado', 'Cualificado', 'Propuesta', 'Negociación', 'Ganado', 'Perdido'];

/** El borde se desvanece solo en el lado donde quedan columnas. */
export const EdgeFade: StoryObj = {
  name: 'Más columnas de las que caben',
  render: () => (
    <div className="flex h-[360px] w-[720px] flex-col">
      <KanbanBoard>
        {many.map((name, i) => (
          <KanbanColumn key={name} title={<KanbanColumnTitle label={name} />} count={i % 3}>
            {Array.from({ length: i % 3 }, (_, j) => <Card key={j} title={`Negocio ${i}-${j}`} sub="Ana López" />)}
            {i % 3 === 0 && <Empty className="border p-6"><EmptyDescription>Sin negocios</EmptyDescription></Empty>}
          </KanbanColumn>
        ))}
      </KanbanBoard>
    </div>
  ),
};
