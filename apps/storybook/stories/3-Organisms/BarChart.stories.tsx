import type { Meta, StoryObj } from '@storybook/react';
import { BarChart, formatNumber, type BarChartProps } from '@autonexhub/react';
import { inCard } from '../in-card';

interface Row {
  name: string;
  calls?: number;
  passed?: number;
  audio?: number;
  images?: number;
  documents?: number;
}

const meta: Meta<BarChartProps<Row>> = {
  title: '3-Organisms/Charts/BarChart',
  component: BarChart<Row>,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Comparar cantidades. Con una serie y hasta ocho barras, cada una lleva su cifra; si los nombres no caben debajo, se tumban solas. Una sola serie, un solo color: el largo de la barra ya dice cuánto es.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<BarChartProps<Row>>;

const results = [
  { name: 'Cita', calls: 120, passed: 14 },
  { name: 'Información', calls: 95, passed: 9 },
  { name: 'Resuelto', calls: 80, passed: 6 },
  { name: 'Derivado', calls: 45, passed: 45 },
  { name: 'Sin resolver', calls: 20, passed: 3 },
];

export const Categorias: Story = {
  name: 'Por categoría',
  decorators: [inCard('Resultado de las conversaciones')],
  args: { label: 'Resultado de las conversaciones', index: 'name', data: results, series: [{ key: 'calls', label: 'Conversaciones', color: 'var(--chart-2)' }] },
};

export const Tumbadas: Story = {
  decorators: [inCard('Resultado de las conversaciones')],
  args: { ...Categorias.args, horizontal: true, height: 200 },
};

export const Agrupadas: Story = {
  decorators: [inCard('Conversaciones y pases a una persona')],
  args: {
    label: 'Conversaciones y pases a una persona, por resultado',
    index: 'name',
    data: results,
    series: [
      { key: 'calls', label: 'Conversaciones' },
      { key: 'passed', label: 'Pasadas a una persona' },
    ],
  },
};

export const Apiladas: Story = {
  decorators: [inCard('Espacio que ocupa cada clínica')],
  args: {
    label: 'Gigas que ocupa cada clínica, por tipo de archivo',
    index: 'name',
    formatValue: (value) => `${formatNumber(value)} GB`,
    series: [
      { key: 'audio', label: 'Audios', stack: 'gb' },
      { key: 'images', label: 'Imágenes', stack: 'gb' },
      { key: 'documents', label: 'Documentos', stack: 'gb' },
    ],
    data: [
      { name: 'Centro', audio: 42, images: 12, documents: 8 },
      { name: 'Norte', audio: 31, images: 18, documents: 4 },
      { name: 'Sur', audio: 26, images: 6 },
      { name: 'Playa', audio: 14, images: 9, documents: 11 },
      { name: 'Puerto', audio: 9, documents: 5 },
    ],
  },
};
