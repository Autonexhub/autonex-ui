import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ComponentProps } from 'react';
import { DataList, DataRow, DatePicker, DateRangePicker, Field, FieldLabel, type DateRangeValue } from '@autonexhub/react';
import { opened } from '../open-story';

const meta: Meta<typeof DatePicker> = {
  title: 'Formularios/Calendar',
  component: DatePicker,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Elegir un día: `Popover` con `Calendar`. Siempre en lugar de un `<input type="date">`. El valor entra y sale como `YYYY-MM-DD`, en hora local. ' +
          'En un formulario va con `size="field"`, igual que un `Select`; en una ficha o una fila, sin caja (`inline`, por defecto) y con `aria-label`: qué fecha es. ' +
          'De qué día a qué día, `DateRangePicker`: sus atajos miran hacia delante (vacaciones, la vigencia de una plantilla). Para filtrar lo que ya ha pasado, `DateRangeFilter`.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof DatePicker>;

function Interactivo({ inicial = null, ...props }: { inicial?: string | null } & Partial<ComponentProps<typeof DatePicker>>) {
  const [value, setValue] = useState<string | null>(inicial);
  return <DatePicker value={value} onChange={setValue} {...props} />;
}

export const DatePickerCampo: Story = {
  ...opened('420px'),
  name: 'DatePicker: en un formulario',
  render: () => (
    <div className="grid w-72 gap-4 sm:w-lg sm:grid-cols-2">
      <Field>
        <FieldLabel htmlFor="desde">Desde</FieldLabel>
        <Interactivo id="desde" size="field" />
      </Field>
      <Field>
        <FieldLabel htmlFor="vence">Vence</FieldLabel>
        <Interactivo id="vence" size="field" inicial="2026-11-01" clearable />
      </Field>
    </div>
  ),
};

export const DatePickerEnFicha: Story = {
  name: 'DatePicker: en una ficha',
  render: () => (
    <DataList className="w-72">
      <DataRow label="Vencimiento">
        <Interactivo aria-label="Vencimiento" inicial="2026-11-01" clearable />
      </DataRow>
    </DataList>
  ),
};

export const DatePickerConLimites: Story = {
  name: 'DatePicker: con días que no se pueden elegir',
  render: () => (
    <div className="w-56">
      <Interactivo aria-label="Vence" size="field" inicial="2026-11-12" min="2026-11-05" max="2026-11-20" />
    </div>
  ),
};

function Fechas({ inicial = null, ...props }: { inicial?: DateRangeValue | null } & Partial<ComponentProps<typeof DateRangePicker>>) {
  const [value, setValue] = useState<DateRangeValue | null>(inicial);
  return (
    <div className="max-w-96">
      <Field>
        <FieldLabel htmlFor="vacaciones">Vacaciones</FieldLabel>
        <DateRangePicker id="vacaciones" size="field" value={value} onChange={setValue} {...props} />
      </Field>
    </div>
  );
}

/** Dos meses, y uno en el móvil. Un atajo lo elige y lo cierra. */
export const DateRangePickerCampo: Story = {
  ...opened('520px'),
  name: 'DateRangePicker: en un formulario',
  render: () => <Fechas clearable inicial={{ from: '2026-11-23', to: '2026-12-04' }} />,
};

/** El primer día ya vale solo: si se cierra aquí, no se pierde. */
export const DateRangePickerFaltaElUltimo: Story = {
  ...opened('520px'),
  name: 'DateRangePicker: con el primer día elegido',
  render: () => <Fechas inicial={{ from: '2026-11-23', to: '2026-12-04' }} />,
  play: async ({ canvasElement }) => {
    const page = canvasElement.ownerDocument;
    let day: HTMLElement | null = null;
    for (let i = 0; i < 50 && !day; i++) {
      await new Promise((r) => setTimeout(r, 50));
      day = page.querySelector('td:not([data-outside]) button[data-range-start=true]');
    }
    day?.click();
  },
};
