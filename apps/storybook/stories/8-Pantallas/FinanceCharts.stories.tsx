import type { Meta, StoryObj } from '@storybook/react-vite';
import { ArrTrajectoryChart, CashFlowChart, CashOverviewChart, MrrBridgeChart, PairedBarsChart, cashMonthly, pairedRowsFromSeries } from '@autonexhub/react';
import { inCard } from '../in-card';
import { cash, plan, pnl, simulation, treasuryByMonth, treasuryByWeek } from '../finance-mocks';

const meta: Meta = {
  title: 'Pantallas de Marta/FinanceCharts',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Las gráficas de Finanzas. Lo que entra va en turquesa, lo que sale en terracota y lo que queda en tinta; lo previsto, en discontinua. Verde y rojo se guardan para lo que va bien o mal.',
      },
    },
  },
};
export default meta;
type Story = StoryObj;

const wide = (title: string) => [inCard(title, { width: 'max-w-5xl' })];

export const Caja: Story = {
  name: 'Caja real y prevista',
  decorators: wide('Caja real y prevista'),
  render: () => <CashOverviewChart series={cashMonthly(cash)} cushionCents={cash.cushion_cents} asOf={cash.as_of} storageKey={null} />,
};

export const CobrosYPagos: Story = {
  name: 'Cobros, pagos y saldo por meses',
  decorators: wide('Cobros, pagos y saldo a 12 meses'),
  render: () => <CashFlowChart data={treasuryByMonth} onPeriodClick={() => undefined} />,
};

export const CobrosYPagosPorSemanas: Story = {
  name: 'Cobros, pagos y saldo por semanas',
  decorators: wide('Cobros, pagos y saldo a 13 semanas'),
  render: () => <CashFlowChart data={treasuryByWeek} onPeriodClick={() => undefined} />,
};

export const BajoElColchon: Story = {
  name: 'Por debajo del colchón',
  decorators: wide('Con un colchón de 85.000 €'),
  render: () => (
    <CashFlowChart
      data={{
        ...treasuryByMonth,
        cushion_cents: 8_500_000,
        breach: { period_start: treasuryByMonth.periods[0].start, balance_cents: treasuryByMonth.periods[0].closing_cents },
      }}
    />
  ),
};

export const IngresosYGastos: Story = {
  name: 'Ingresos y gastos',
  decorators: wide('Ingresos y gastos de 12 meses'),
  render: () => (
    <PairedBarsChart rows={pairedRowsFromSeries(pnl)} incompleteMonths={pnl.filter((m) => m.costs_incomplete).map((m) => m.month)} onMonthClick={() => undefined} />
  ),
};

export const Trayectoria: Story = {
  name: 'Trayectoria del ARR',
  decorators: wide('Del ARR de hoy al objetivo'),
  render: () => <ArrTrajectoryChart actualArr={plan.actual_arr ?? []} simulation={simulation('upside')} milestones={plan.milestones ?? []} />,
};

export const PuenteDelMrr: Story = {
  name: 'Puente del MRR',
  decorators: [inCard('MRR de octubre')],
  render: () => (
    <MrrBridgeChart
      row={{
        month: '2026-10',
        start_cents: 2_570_000,
        new_cents: 210_000,
        expansion_cents: 40_000,
        reactivation_cents: 0,
        contraction_cents: -50_000,
        churn_cents: -60_000,
        paused_cents: -15_000,
        timing_cents: 5_000,
        end_cents: 2_700_000,
        net_cents: 130_000,
      }}
    />
  ),
};
