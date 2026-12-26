import type { Meta, StoryObj } from '@storybook/react';
import { KanbanBoard, KanbanCard, KanbanCardSection, KanbanColumn, KanbanColumnTitle, Empty, EmptyDescription } from '@autonexhub/react';

/**
 * El tablero de Negocios, Tareas, Candidatos e Incidencias. Solo pinta: arrastrar lo conecta cada página (HTML5 o
 * dnd-kit) con sus props y su `ref`.
 */
const meta: Meta = { title: '2-Molecules/Kanban', tags: ['autodocs'] };
export default meta;

const Card = ({ title, sub, selected }: { title: string; sub: string; selected?: boolean }) => (
  <KanbanCard selected={selected}>
    <KanbanCardSection><p className="text-sm font-medium">{title}</p></KanbanCardSection>
    <KanbanCardSection><p className="text-xs text-muted-foreground">{sub}</p></KanbanCardSection>
  </KanbanCard>
);

export const Board: StoryObj = {
  name: 'Tablero',
  render: () => (
    <div className="h-[520px]">
      <KanbanBoard>
        <KanbanColumn title={<KanbanColumnTitle label="Pendiente" variant="warning" />} count={2} footer="1 urgente">
          <Card title="Cambio de cita del jueves" sub="Ana López, WhatsApp" selected />
          <Card title="Factura duplicada" sub="Luis Gil, llamada" />
        </KanbanColumn>
        <KanbanColumn title={<KanbanColumnTitle label="En progreso" variant="info" />} count={1}>
          <Card title="Resultados sin recibir" sub="Marta Ruiz, Web" />
        </KanbanColumn>
        <KanbanColumn title={<KanbanColumnTitle label="Propuesta" dotClassName="bg-(--chart-1)" />} count={0} isDropTarget>
          <Empty className="border p-6"><EmptyDescription>Suelta aquí</EmptyDescription></Empty>
        </KanbanColumn>
      </KanbanBoard>
    </div>
  ),
};

const many = ['Nuevo', 'Contactado', 'Cualificado', 'Propuesta', 'Negociación', 'Ganado', 'Perdido'];

/** El borde se desvanece solo en el lado donde quedan columnas. */
export const EdgeFade: StoryObj = {
  name: 'Más columnas de las que caben',
  render: () => (
    <div className="h-[360px] w-[720px]">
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
