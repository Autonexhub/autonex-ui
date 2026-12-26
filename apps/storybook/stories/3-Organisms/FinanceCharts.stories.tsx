import type { Meta, StoryObj } from '@storybook/react';
import { ArrTrajectoryChart, CashFlowChart, CashOverviewChart, MrrBridgeChart, PairedBarsChart, cashMonthly, pairedRowsFromSeries } from '@autonexhub/react';
import { inCard } from '../in-card';
import { overviewFixture, planFixture, treasuryFixture, treasuryWeeksFixture } from './financeV2Fixtures';
import { simulationFor } from './planStoryData';

const meta: Meta = {
  title: '3-Organisms/Charts/FinanceCharts',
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

const { cash, pnl_12m: pnl } = overviewFixture;
/** El forecast con el ahorro de cada mes multiplicado: Cielo ahorra más que Tierra, e Infierno menos. */
const scenario = (factor: number) =>
  cash.forecast.map((f) => ({ ...f, closing_cents: Math.round(cash.balance_cents + (f.closing_cents - cash.balance_cents) * factor) }));
const cashWithScenarios = { ...cash, forecast_scenarios: { downside: scenario(0.4), base: cash.forecast, upside: scenario(1.4) } };
const wide = (title: string) => [inCard(title, { width: 'max-w-5xl' })];

export const Caja: Story = {
  name: 'Caja real y prevista',
  decorators: wide('Caja real y prevista'),
  render: () => <CashOverviewChart series={cashMonthly(cashWithScenarios)} cushionCents={cash.cushion_cents} asOf={cash.as_of} storageKey={null} />,
};

export const CobrosYPagos: Story = {
  name: 'Cobros, pagos y saldo por meses',
  decorators: wide('Cobros, pagos y saldo a 12 meses'),
  render: () => <CashFlowChart data={treasuryFixture} onPeriodClick={() => undefined} />,
};

export const CobrosYPagosPorSemanas: Story = {
  name: 'Cobros, pagos y saldo por semanas',
  decorators: wide('Cobros, pagos y saldo a 13 semanas'),
  render: () => <CashFlowChart data={treasuryWeeksFixture} onPeriodClick={() => undefined} />,
};

export const BajoElColchon: Story = {
  name: 'Por debajo del colchón',
  decorators: wide('Con un colchón de 14.000 €'),
  render: () => (
    <CashFlowChart
      data={{
        ...treasuryFixture,
        cushion_cents: 1_400_000,
        breach: { period_start: treasuryFixture.periods[0].start, balance_cents: treasuryFixture.periods[0].closing_cents },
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
  render: () => <ArrTrajectoryChart actualArr={planFixture.actual_arr ?? []} simulation={simulationFor('upside')} milestones={planFixture.milestones ?? []} />,
};

export const PuenteDelMrr: Story = {
  name: 'Puente del MRR',
  decorators: [inCard('MRR de octubre')],
  render: () => (
    <MrrBridgeChart
      row={{
        month: '2026-10',
        start_cents: 292898,
        new_cents: 214500,
        expansion_cents: 18000,
        reactivation_cents: 0,
        contraction_cents: -75000,
        churn_cents: -29000,
        paused_cents: -15000,
        timing_cents: -9000,
        end_cents: 397398,
        net_cents: 104500,
      }}
    />
  ),
};
