import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { addMonths, isSameMonth } from 'date-fns';
import { Badge, MonthGrid, PeriodNav, formatMonth, fromDateKey } from '@autonexhub/react';

/**
 * El mes, junto a la semana de `TimeGrid`: cuántas clases hay cada día. Al pulsar uno se abre, o se queda marcado con `selected`.
 * Cuántas hay va en texto; la etiqueta, solo para lo que pide algo, como una clase sin cubrir.
 */
const meta: Meta<typeof MonthGrid> = {
  title: 'Pantallas de Marta/TimeGrid',
  component: MonthGrid,
  parameters: { layout: 'padded', controls: { disable: true } },
};
export default meta;
type Story = StoryObj<typeof MonthGrid>;

/** Seis clases los lunes, cinco los martes… y ninguna el domingo. */
const classesOn = (day: string) => [0, 6, 5, 6, 4, 3, 2][fromDateKey(day).getDay()];

export const MonthGridClases: Story = {
  name: 'MonthGrid: clases por mes',
  render: function Clases() {
    const [month, setMonth] = useState(() => new Date());
    const [day, setDay] = useState<string | null>(null);
    return (
      <div className="flex flex-col gap-4">
        <PeriodNav
          onPrevious={() => setMonth(addMonths(month, -1))}
          onToday={isSameMonth(month, new Date()) ? undefined : () => setMonth(new Date())}
          onNext={() => setMonth(addMonths(month, 1))}
        >
          {formatMonth(month)}
        </PeriodNav>
        <MonthGrid
          month={month}
          selected={day}
          onSelect={setDay}
          renderDay={(key) => {
            const count = classesOn(key);
            return count > 0 && (
              <>
                <span className="text-muted-foreground">{count} clases</span>
                {key.endsWith('-10') && <Badge variant="destructive">1 sin cubrir</Badge>}
              </>
            );
          }}
        />
      </div>
    );
  },
};

/** El mes ya se ve; falta lo de cada día. */
export const MonthGridCargando: Story = {
  name: 'MonthGrid: cargando',
  render: () => <MonthGrid month={new Date()} loading onSelect={() => {}} renderDay={() => null} />,
};
