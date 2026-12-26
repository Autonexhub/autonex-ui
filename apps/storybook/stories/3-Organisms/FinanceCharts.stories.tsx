import type { ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import {
  ArrTrajectoryChart,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CashFlowChart,
  CashOverviewChart,
  MrrBridgeChart,
  PairedBarsChart,
  TooltipProvider,
  cashMonthly,
  pairedRowsFromSeries,
} from '@autonexhub/react';
import { overviewFixture, planFixture, treasuryFixture, treasuryWeeksFixture } from './financeV2Fixtures';
import { simulationFor } from './planStoryData';

const meta: Meta = {
  title: '3-Organisms/FinanceCharts',
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: 'Las gráficas de Finanzas, cada una dentro de una `Card` con su título. Lo real va en línea continua y lo previsto en discontinua.' } },
  },
  decorators: [
    (Story) => (
      <TooltipProvider>
        <div className="w-full max-w-6xl p-6">
          <Story />
        </div>
      </TooltipProvider>
    ),
  ],
};
export default meta;
type Story = StoryObj;

const Chart = ({ title, children }: { title: string; children: ReactNode }) => (
  <Card>
    <CardHeader>
      <CardTitle>{title}</CardTitle>
    </CardHeader>
    <CardContent>{children}</CardContent>
  </Card>
);

const { cash, pnl_12m: pnl } = overviewFixture;

export const Caja: Story = {
  name: 'Caja real y prevista',
  render: () => (
    <Chart title="Caja real y prevista">
      <CashOverviewChart series={cashMonthly(cash)} cushionCents={cash.cushion_cents} asOf={cash.as_of} height={250} storageKey={null} />
    </Chart>
  ),
};

export const CobrosYPagos: Story = {
  name: 'Cobros, pagos y saldo por meses',
  render: () => (
    <Chart title="Cobros, pagos y saldo a 12 meses">
      <CashFlowChart data={treasuryFixture} height={320} onPeriodClick={() => undefined} />
    </Chart>
  ),
};

export const CobrosYPagosPorSemanas: Story = {
  name: 'Cobros, pagos y saldo por semanas',
  render: () => (
    <Chart title="Cobros, pagos y saldo a 13 semanas">
      <CashFlowChart data={treasuryWeeksFixture} height={320} onPeriodClick={() => undefined} />
    </Chart>
  ),
};

export const BajoElColchon: Story = {
  name: 'Cobros, pagos y saldo por debajo del colchón',
  render: () => (
    <Chart title="Con un colchón de 14.000 €">
      <CashFlowChart
        data={{
          ...treasuryFixture,
          cushion_cents: 1_400_000,
          breach: { period_start: treasuryFixture.periods[0].start, balance_cents: treasuryFixture.periods[0].closing_cents },
        }}
        height={320}
      />
    </Chart>
  ),
};

export const IngresosYGastos: Story = {
  name: 'Ingresos y gastos',
  render: () => (
    <Chart title="Ingresos y gastos de 12 meses">
      <PairedBarsChart rows={pairedRowsFromSeries(pnl)} incompleteMonths={pnl.filter((m) => m.costs_incomplete).map((m) => m.month)} onMonthClick={() => undefined} />
    </Chart>
  ),
};

export const Trayectoria: Story = {
  name: 'Trayectoria del ARR',
  render: () => (
    <Chart title="Del ARR de hoy al objetivo">
      <ArrTrajectoryChart actualArr={planFixture.actual_arr ?? []} simulation={simulationFor('upside')} milestones={planFixture.milestones ?? []} />
    </Chart>
  ),
};

export const PuenteDelMrr: Story = {
  name: 'Puente del MRR',
  render: () => (
    <Chart title="MRR de octubre">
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
    </Chart>
  ),
};
