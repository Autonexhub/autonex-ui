import type { Meta, StoryObj } from '@storybook/react';
import {
  Button,
  Card,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@autonexhub/react';
import { ChartBar, ChatCircle, MagnifyingGlass, Plus } from '@phosphor-icons/react';

const meta: Meta<typeof Empty> = {
  title: '2-Molecules/Empty',
  component: Empty,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Lo que se ve cuando no hay nada: una lista vacía, una búsqueda sin resultados o una gráfica sin datos. ' +
          'Título corto, una frase que diga qué hacer y, si lo hay, un solo botón.\n\n' +
          '```\nEmpty\n├── EmptyHeader\n│   ├── EmptyMedia\n│   ├── EmptyTitle\n│   └── EmptyDescription\n└── EmptyContent\n```',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Empty>;

export const Default: Story = {
  name: 'Con acción',
  render: () => (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon"><ChatCircle /></EmptyMedia>
        <EmptyTitle>Aún no hay conversaciones</EmptyTitle>
        <EmptyDescription>Conecta un canal y aparecerán aquí en cuanto escriba el primer cliente.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button><Plus data-icon="inline-start" /> Conectar canal</Button>
      </EmptyContent>
    </Empty>
  ),
};

export const SinResultados: Story = {
  name: 'Búsqueda sin resultados',
  render: () => (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon"><MagnifyingGlass /></EmptyMedia>
        <EmptyTitle>Ningún contacto coincide</EmptyTitle>
        <EmptyDescription>Prueba con otro nombre o quita algún filtro.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline">Quitar filtros</Button>
      </EmptyContent>
    </Empty>
  ),
};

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

export const EnTarjeta: Story = {
  name: 'Gráfica sin datos',
  render: () => (
    <Card className="max-w-xl">
      <Empty className="h-64 p-6">
        <EmptyHeader>
          <EmptyMedia variant="icon"><ChartBar /></EmptyMedia>
          <EmptyTitle>Sin datos en este periodo</EmptyTitle>
          <EmptyDescription>Amplía las fechas para ver la gráfica.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    </Card>
  ),
};
