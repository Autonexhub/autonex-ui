import type { Meta, StoryObj } from '@storybook/react-vite';
import * as React from 'react';
import { Calendar, Card } from '@autonexhub/react';

const meta: Meta<typeof Calendar> = {
  title: 'Formularios/Calendar',
  component: Calendar,
  tags: ['autodocs'],
  argTypes: {
    mode: {
      control: 'select',
      options: ['single', 'multiple', 'range'],
      description: 'Modo de selección',
      table: { defaultValue: { summary: 'single' } },
    },
    showOutsideDays: {
      control: 'boolean',
      description: 'Muestra los días de los meses contiguos',
      table: { defaultValue: { summary: 'true' } },
    },
    disabled: {
      control: 'boolean',
      description: 'Desactiva el calendario',
    },
  },
  parameters: {
    docs: {
      description: {
        component: 'Calendario para elegir fechas, en el idioma de `setLocale` (español si no se pone). Dentro de un formulario se usa `DatePicker`; para filtrar, `DateRangeFilter`.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Calendar>;

export const Single: Story = {
  name: 'Una fecha',
  render: function Render() {
    const [date, setDate] = React.useState<Date | undefined>(new Date());
    return (
      <Card className="w-fit p-0">
        <Calendar mode="single" selected={date} onSelect={setDate} />
      </Card>
    );
  },
};

export const Range: Story = {
  name: 'Rango',
  render: function Render() {
    const [range, setRange] = React.useState<{ from: Date; to?: Date } | undefined>({
      from: new Date(),
      to: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });
    return (
      <Card className="w-fit p-0">
        <Calendar mode="range" selected={range} onSelect={setRange as any} numberOfMonths={2} />
      </Card>
    );
  },
};

export const Disabled: Story = {
  name: 'Desactivado',
  render: () => (
    <Card className="w-fit p-0">
      <Calendar mode="single" disabled />
    </Card>
  ),
};
