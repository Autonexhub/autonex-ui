import type { Meta, StoryObj } from '@storybook/react';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@autonexhub/react';
import { ChartBar } from '@phosphor-icons/react';

const meta: Meta<typeof Empty> = {
  title: 'Avisos y ventanas/Empty',
  component: Empty,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Lo que se ve cuando no hay nada: una lista vacía, una búsqueda sin resultados o una gráfica sin datos. ' +
          'Título corto, una frase que diga qué hacer y, si lo hay, un solo botón. Si no hay nada por culpa de un filtro, el botón es «Quitar filtros». ' +
          'Casi siempre basta con `EmptyState`, que ya trae las partes en su sitio.\n\n' +
          '```\nEmpty\n├── EmptyHeader\n│   ├── EmptyMedia\n│   ├── EmptyTitle\n│   └── EmptyDescription\n└── EmptyContent\n```',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Empty>;

export const ConBorde: Story = {
  name: 'Con borde',
  render: () => (
    <Empty className="border">
      <EmptyHeader>
        <EmptyTitle>Sin notas</EmptyTitle>
        <EmptyDescription>Las notas que escribas sobre este contacto se guardan aquí.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  ),
};

export const GraficaSinDatos: Story = {
  name: 'Gráfica sin datos',
  render: () => (
    <Empty className="h-64 p-6">
      <EmptyHeader>
        <EmptyMedia variant="icon"><ChartBar /></EmptyMedia>
        <EmptyTitle>Sin datos en este periodo</EmptyTitle>
        <EmptyDescription>Amplía las fechas para ver la gráfica.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  ),
};
