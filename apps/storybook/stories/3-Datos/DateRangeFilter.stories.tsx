import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import type { DateRange } from 'react-day-picker';
import { startOfDay, startOfMonth, subDays } from 'date-fns';
import { DateRangeFilter } from '@autonexhub/react';
import { opened } from '../open-story';

const meta: Meta<typeof DateRangeFilter> = {
  title: 'Datos/FilterBar',
  component: DateRangeFilter,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Rango de fechas de una pantalla: rangos rápidos y, a medida, `Calendar` con su operador (está entre, es, antes de, después de). ' +
          'Es el mismo panel que las fechas de `FilterBar`. Con `date` y `onDateChange` lo controla la app; sin ellos guarda su propio valor. ' +
          '`extraPresets` añade rangos propios al principio y `minDate` impide elegir antes de ese día.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof DateRangeFilter>;

function Controlado({ inicial, ...props }: { inicial?: DateRange } & Omit<React.ComponentProps<typeof DateRangeFilter>, 'date' | 'onDateChange'>) {
  const [date, setDate] = useState<DateRange | undefined>(inicial);
  return <DateRangeFilter date={date} onDateChange={setDate} {...props} />;
}

export const DateRangeFilterDefault: Story = {
  ...opened('480px'),
  name: 'DateRangeFilter: por defecto',
  render: () => <Controlado inicial={{ from: startOfMonth(new Date()), to: new Date() }} />,
};

export const DateRangeFilterSinFechas: Story = {
  name: 'DateRangeFilter: sin fechas elegidas',
  render: () => <Controlado />,
};

export const DateRangeFilterConRangosPropios: Story = {
  name: 'DateRangeFilter: con rangos propios y fecha mínima',
  render: () => (
    <Controlado
      inicial={{ from: subDays(new Date(), 6), to: new Date() }}
      minDate={startOfDay(subDays(new Date(), 90))}
      extraPresets={[{ label: 'Ciclo de facturación', getValue: () => ({ from: subDays(new Date(), 30), to: new Date() }) }]}
    />
  ),
};
