import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { addWeeks, isSameDay, startOfWeek } from 'date-fns';
import { PeriodNav, formatWeek } from '@autonexhub/react';

/** Encima de un `TimeGrid`: la semana anterior, la de hoy y la siguiente. La fecha se escribe con `formatWeek` o `formatMonth`. */
const meta: Meta<typeof PeriodNav> = {
  title: 'Pantallas de Marta/TimeGrid',
  component: PeriodNav,
  tags: ['autodocs'],
  parameters: { controls: { disable: true } },
};
export default meta;
type Story = StoryObj<typeof PeriodNav>;

const TODAY = startOfWeek(new Date(2026, 11, 23), { weekStartsOn: 1 });

export const PeriodNavSemana: Story = {
  name: 'PeriodNav: por semanas',
  render: function Semana() {
    const [week, setWeek] = useState(TODAY);
    return (
      <PeriodNav
        onPrevious={() => setWeek(addWeeks(week, -1))}
        // En la semana de hoy no hay adónde volver.
        onToday={isSameDay(week, TODAY) ? undefined : () => setWeek(TODAY)}
        onNext={() => setWeek(addWeeks(week, 1))}
      >
        {formatWeek(week)}
      </PeriodNav>
    );
  },
};
