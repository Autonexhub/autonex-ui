import { useState, type ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import {
  AlertsTable,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CashFlowTable,
  CashPeriodDetail,
  CushionEditor,
  FixedCosts,
  ForecastDrivers,
  ForecastTable,
  FreshnessLine,
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
  MilestoneProgress,
  MilestonesDialog,
  PlanVsActualTable,
  ReceivablesPanel,
  RecurringCostDialog,
  ScenarioCards,
  StatementTable,
  SyncButton,
  TooltipProvider,
  depositedNoteText,
  formatMoney,
  formatMoneyCents,
  withExtraMonth,
  withPendingMonth,
  type AgingDeposit,
  type AgingDocument,
  type FinanceAging,
  type FinanceAlert,
  type PlanLevers,
  type PlanScenario,
  type PlanScenarioKey,
  type PlanVsActual,
  type RecurringCost,
} from '@autonexhub/react';
import { overviewFixture, planFixture, resultsFixture, resultsYoyFixture, simulationFixture, treasuryFixture } from './financeV2Fixtures';

const meta: Meta = {
  title: '3-Organisms/Finance',
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Las tablas, tarjetas y ventanas de Finanzas. Solo pintan: los datos y las llamadas los pone la página, y todos los textos se cambian en `labels`. ' +
          'Las cabeceras con flecha ordenan (de menor a mayor, de mayor a menor y como venía). Las cifras sueltas son `StatCard` y las gráficas están en FinanceCharts.',
      },
    },
  },
  decorators: [
    (Story) => (
      <TooltipProvider>
        <div className="flex w-full max-w-6xl flex-col gap-4 p-6">
          <Story />
        </div>
      </TooltipProvider>
    ),
  ],
};
export default meta;
type Story = StoryObj;

/* ---------- Resumen ---------- */

const ALERTS: FinanceAlert[] = [
  { id: '1', severity: 'high', type: 'Cobro', title: 'Zamora Fitness: factura vencida hace 40 días', amount_cents: 42000, action: { label: 'Ver', href: '#' } },
  { id: '2', severity: 'medium', type: 'Banco', title: 'Ávila Spa: movimiento sin conciliar', amount_cents: 9900, action: { label: 'Conciliar', href: '#' } },
  { id: '3', severity: 'low', type: 'IVA', title: 'Ávila Dental: revisar IVA', amount_cents: null },
  { id: '4', severity: 'high', type: 'Cobro', title: 'Barcelona Gafas: recibo devuelto', amount_cents: 120000 },
  { id: '5', severity: 'medium', type: 'Coste', title: 'Coste fijo sin categoría', amount_cents: 3000 },
  { id: '6', severity: 'low', type: 'Banco', title: 'Comisión de Stripe sin asignar', amount_cents: 105 },
];

export const Alertas: Story = { render: () => <AlertsTable alerts={ALERTS} /> };
export const SinAlertas: Story = { name: 'Alertas, ninguna', render: () => <AlertsTable alerts={[]} total={0} /> };

const pva = overviewFixture.plan_vs_actual as PlanVsActual;

export const PlanFrenteAReal: Story = {
  name: 'Plan frente a lo real',
  render: () => (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Frente al plan</CardTitle>
        <CardDescription>Escenario Cielo</CardDescription>
      </CardHeader>
      <CardContent>
        <PlanVsActualTable
          data={{
            ...pva,
            month: '2026-11',
            scored: true,
            rows: [
              { key: 'mrr', label: 'MRR', plan_cents: 506958, actual_cents: 480000, delta_cents: -26958 },
              { key: 'new_mrr', label: 'MRR nuevo neto del mes', plan_cents: 94560, actual_cents: 67602, delta_cents: -26958 },
              { key: 'customers', label: 'Clientes activos', plan: 17, actual: 18, delta: 1 },
            ],
          }}
        />
      </CardContent>
    </Card>
  ),
};

export const Sincronizacion: Story = {
  name: 'Sincronización con Holded',
  render: () => {
    const run = { started_at: '2026-11-06 02:10:00', api_calls: 42 };
    const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();
    return (
      <div className="flex flex-col items-start gap-6">
        <SyncButton lastRun={{ ...run, finished_at: ago(3), status: 'ok' }} onSync={() => undefined} />
        <SyncButton lastRun={{ ...run, finished_at: ago(180), status: 'ok' }} syncing onSync={() => undefined} />
        <SyncButton lastRun={{ ...run, finished_at: null, status: 'failed', error: 'Holded respondió 502' }} onSync={() => undefined} />
        <SyncButton lastRun={null} onSync={() => undefined} />
        <FreshnessLine data={{ as_of: '2026-11-05 08:40', last_sync_at: '2026-11-04 23:30', last_closed_month: '2026-10' }} />
      </div>
    );
  },
};

/* ---------- Cuenta de resultados ---------- */

const { statement } = resultsFixture;
const incompleteMonths = resultsFixture.series.filter((m) => m.costs_incomplete).map((m) => m.month);

export const CuentaDeResultados: StoryObj<typeof StatementTable> = {
  name: 'Cuenta de resultados',
  args: { compare: 'prev', mode: 'amount', showAccounts: true },
  argTypes: {
    compare: { control: 'inline-radio', options: ['prev', 'yoy'], description: 'Frente al mes anterior o al mismo mes del año pasado.' },
    mode: { control: 'inline-radio', options: ['amount', 'pct'], description: 'En euros o en % sobre los ingresos.' },
    showAccounts: { control: 'boolean', description: 'El número de cuenta junto al nombre.' },
  },
  render: ({ compare, mode, showAccounts }) => {
    const s = compare === 'yoy' ? withExtraMonth(statement, resultsYoyFixture.statement) : statement;
    return <StatementTable columns={s.columns} rows={s.rows} compare={compare} mode={mode} showAccounts={showAccounts} incompleteMonths={incompleteMonths} />;
  },
};

export const CuentaDeResultadosDoceMeses: Story = {
  name: 'Cuenta de resultados, doce meses',
  render: () => <StatementTable columns={statement.columns} rows={statement.rows} view="wide" incompleteMonths={incompleteMonths} />,
};

export const CuentaDeResultadosCargando: Story = {
  name: 'Cuenta de resultados, mientras llega un mes',
  render: () => {
    const s = withPendingMonth(statement, '2025-10');
    return <StatementTable columns={s.columns} rows={s.rows} mode="pct" compare="yoy" showAccounts={false} loadingMonths={['2025-10']} />;
  },
};

/* ---------- Tesorería ---------- */

const invoice = (number: string, contact_name: string, pending_cents: number, extra: Partial<AgingDocument> = {}): AgingDocument => ({
  holded_id: number,
  number,
  contact_name,
  date: '2026-11-03',
  due_date: '2026-11-18',
  total_cents: pending_cents,
  pending_cents,
  days_overdue: 0,
  bucket: 'por_vencer',
  payment_method: null,
  flags: [],
  ...extra,
});
const deposit: AgingDeposit = {
  arrival_date: '2026-11-24',
  amount_cents: 142674,
  fee_cents: 105,
  movement_description: 'Ingreso de Stripe',
  lines: [
    { document_number: 'F260019', client_name: 'Burger Norte', label: null, gross_cents: 50000 },
    { document_number: 'F260020', client_name: 'Burger Norte', label: null, gross_cents: 92779 },
  ],
};
const inBank = { days_overdue: 6, bucket: '1_30', flags: ['cobrado_en_banco'], deposit } as Partial<AgingDocument>;
const receivable: FinanceAging = {
  total_cents: 822779,
  estimated_real_cents: 680000,
  deposited_cents: 142779,
  expected_30d_cents: 360000,
  dso_days: 32,
  buckets: [
    { key: 'por_vencer', label: 'Por vencer', count: 2, pending_cents: 360000 },
    { key: '1_30', label: '1–30', count: 2, pending_cents: 142779 },
    { key: '31_60', label: '31–60', count: 1, pending_cents: 120000 },
    { key: 'sin_vencimiento', label: 'Sin vencimiento', count: 1, pending_cents: 200000 },
  ],
  documents: [
    invoice('F260007', 'Zamora Fitness', 120000, { date: '2026-09-17', due_date: '2026-10-01', days_overdue: 40, bucket: '31_60' }),
    invoice('F260033', 'Zamora Fitness', 60000, { date: '2026-11-28', due_date: '2026-12-28' }),
    invoice('F260031', 'Ávila Spa', 300000, { date: '2026-11-20', due_date: '2026-12-20' }),
    invoice('F260028', 'Ávila Dental', 200000, { date: '2026-11-01', due_date: null, bucket: 'sin_vencimiento' }),
    invoice('F260019', 'Burger Norte', 50000, inBank),
    invoice('F260020', 'Burger Norte', 92779, inBank),
  ],
  by_contact: [
    { contact_id: 'z', contact_name: 'Zamora Fitness', pending_cents: 180000, overdue_cents: 120000, oldest_number: 'F260007', oldest_date: '2026-09-17', max_days_overdue: 40, count: 2 },
    { contact_id: 'a', contact_name: 'Ávila Spa', pending_cents: 300000, overdue_cents: 0, oldest_number: 'F260031', oldest_date: '2026-11-20', max_days_overdue: 0, count: 1 },
    { contact_id: 'd', contact_name: 'Ávila Dental', pending_cents: 200000, overdue_cents: 0, oldest_number: 'F260028', oldest_date: '2026-11-01', max_days_overdue: 0, count: 1 },
    { contact_id: 'b', contact_name: 'Burger Norte', pending_cents: 142779, overdue_cents: 0, oldest_number: 'F260019', oldest_date: '2026-11-03', max_days_overdue: 0, count: 2 },
  ],
  methods_by_contact: {
    z: { method: 'sepa', organization_id: 1 },
    a: { method: 'transfer', organization_id: 2 },
    b: { method: 'sepa', organization_id: 3 },
  },
};

export const CobrosPendientes: Story = {
  name: 'Cobros pendientes',
  render: () => (
    <ReceivablesPanel
      aging={receivable}
      kind="receivable"
      note={depositedNoteText(receivable)}
      renderDocumentDetail={(d) =>
        d.deposit ? (
          <ItemGroup>
            {d.deposit.lines.map((line) => (
              <Item key={line.document_number} size="xs" variant="muted">
                <ItemContent>
                  <ItemTitle>{line.document_number}</ItemTitle>
                  <ItemDescription>{line.client_name}</ItemDescription>
                </ItemContent>
                <span className="tabular-nums">{formatMoneyCents(line.gross_cents)}</span>
              </Item>
            ))}
          </ItemGroup>
        ) : null
      }
    />
  ),
};

export const NadaPorPagar: Story = {
  name: 'Pagos pendientes, ninguno',
  render: () => <ReceivablesPanel aging={treasuryFixture.payable} kind="payable" />,
};

export const CajaPorMeses: Story = {
  name: 'Caja por meses',
  render: () => <CashFlowTable data={treasuryFixture} onPeriodClick={() => undefined} />,
};

export const DetalleDeUnMes: Story = {
  name: 'Caja, detalle de un mes',
  render: () => <CashPeriodDetail period={treasuryFixture.periods[0]} onClose={() => undefined} />,
};

export const Colchon: Story = {
  name: 'Colchón mínimo de caja',
  parameters: { docs: { story: { inline: false, height: '340px' } } },
  render: function Render() {
    const [cents, setCents] = useState(500_000);
    const [open, setOpen] = useState(true);
    return (
      <CushionEditor cushionCents={cents} onSave={setCents} open={open} onOpenChange={setOpen}>
        <Button variant="outline" className="self-center">
          Colchón de {formatMoney(cents / 100, 'EUR', { maximumFractionDigits: 0 })}
        </Button>
      </CushionEditor>
    );
  },
};

/* ---------- Plan y previsión ---------- */

const milestones = planFixture.milestones ?? [];

export const Escenarios: Story = {
  render: function Render() {
    const [active, setActive] = useState<PlanScenarioKey>('upside');
    return <ScenarioCards compare={planFixture.compare ?? {}} active={active} onSelect={setActive} />;
  },
};

export const PrevisionPorMeses: Story = {
  name: 'Previsión por meses',
  render: () => <ForecastTable months={simulationFixture.months} cushionCents={simulationFixture.cushion_cents ?? 0} />,
};

const leversOf = ({ key: _key, label: _label, origin: _origin, ...levers }: PlanScenario): PlanLevers => levers;

export const Hipotesis: Story = {
  name: 'Hipótesis del plan',
  render: function Render() {
    const [scenario, setScenario] = useState<PlanScenarioKey>('base');
    const saved = leversOf(planFixture.scenarios[scenario]);
    const [levers, setLevers] = useState<PlanLevers>({ ...saved, discoveries_per_month: 200 });
    return (
      <div className="max-w-md">
        <ForecastDrivers
          scenario={scenario}
          onScenario={(s) => {
            setScenario(s);
            setLevers(leversOf(planFixture.scenarios[s]));
          }}
          levers={levers}
          saved={saved}
          onChange={setLevers}
          history={planFixture.defaults_from_history?.base}
          historyNotes={planFixture.defaults_from_history?.notes}
          monthsUsed={6}
          dirty={JSON.stringify(levers) !== JSON.stringify(saved)}
          onSave={() => undefined}
          onReset={() => setLevers(saved)}
          cushionCents={planFixture.cushion_cents}
          onCushionSave={() => undefined}
          fixedCostsMonthlyCents={planFixture.fixed_costs.monthly_total_cents}
          fixedCostsMissing
        />
      </div>
    );
  },
};

const cost = (id: number, name: string, category: RecurringCost['category'], amount_cents: number, day_of_month: number): RecurringCost => ({
  id,
  name,
  category,
  amount_cents,
  vat_basis_points: category === 'personal' ? 0 : 2100,
  frequency: 'monthly',
  day_of_month,
  months_of_year: [],
  start_month: '2026-01',
  end_month: null,
  active: true,
  notes: '',
});
const costs = [
  cost(1, 'Nóminas socios', 'personal', 650_000, 28),
  cost(2, 'HubSpot', 'comercial', 44_713, 1),
  cost(3, 'LiveKit', 'cogs_saas', 31_023, 1),
  cost(4, 'Asesoría', 'general', 7_689, 5),
  cost(5, 'Zoom', 'general', 1_500, 12),
];

export const CostesFijos: Story = {
  name: 'Costes fijos',
  render: () => (
    <FixedCosts
      fixedCosts={{
        monthly_total_cents: 734_925,
        annual_total_cents: 8_819_100,
        items: costs,
        by_category: [
          { category: 'personal', label: 'Personal', monthly_cents: 650_000 },
          { category: 'comercial', label: 'Ventas y marketing', monthly_cents: 44_713 },
          { category: 'cogs_saas', label: 'Coste de servir (SaaS)', monthly_cents: 31_023 },
          { category: 'general', label: 'Generales y administración', monthly_cents: 9_189 },
        ],
      }}
      suggestions={planFixture.suggestions}
      onAdd={() => undefined}
      onEdit={() => undefined}
      onDelete={() => undefined}
      onAddSuggestion={() => undefined}
      onAddSuggestions={() => undefined}
    />
  ),
};

/** Una ventana abierta desde el principio, con su botón para volver a abrirla. */
function OpenWindow({ button, children }: { button: string; children: (open: boolean, setOpen: (open: boolean) => void) => ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="min-h-[34rem]">
      <Button onClick={() => setOpen(true)}>{button}</Button>
      {children(open, setOpen)}
    </div>
  );
}

export const CosteFijo: Story = {
  name: 'Ventana de un coste fijo',
  parameters: { docs: { story: { inline: false, height: '620px' } } },
  render: () => (
    <OpenWindow button="Editar coste">
      {(open, setOpen) => <RecurringCostDialog open={open} onOpenChange={setOpen} cost={{ ...costs[0], notes: 'Sube un 3 % en enero' }} onSubmit={async () => undefined} />}
    </OpenWindow>
  ),
};

export const Hitos: Story = {
  name: 'Ventana de hitos',
  parameters: { docs: { story: { inline: false, height: '620px' } } },
  render: () => (
    <OpenWindow button="Editar hitos">
      {(open, setOpen) => <MilestonesDialog open={open} onOpenChange={setOpen} milestones={milestones} onSubmit={async () => undefined} />}
    </OpenWindow>
  ),
};

export const SiguienteHito: Story = {
  name: 'Siguiente hito',
  render: () => (
    <div className="flex max-w-xl flex-col gap-8">
      <MilestoneProgress milestone={{ month: '2027-03', arr_cents: 16_600_000, arr_now_cents: 4_948_776, progress_bp: 2981, required_new_mrr_cents: 1_210_000 }} />
      <MilestoneProgress milestone={null} />
    </div>
  ),
};
