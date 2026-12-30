import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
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
  type RecurringCost,
} from '@autonexhub/react';
import { Behind } from '../behind';
import { plan, pnl, results, resultsLastYear, simulation, treasuryByMonth } from '../finance-mocks';

const meta: Meta = {
  title: 'Pantallas de Marta/Finance',
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Las tablas, tarjetas y paneles de Finanzas. Solo pintan: los datos y las llamadas los pone la página, y todos los textos se cambian en `labels`. ' +
          'Las cabeceras con flecha ordenan (de menor a mayor, de mayor a menor y como venía). Las cifras sueltas son `StatCard` y las gráficas están en FinanceCharts.',
      },
    },
  },
  decorators: [
    (Story, { parameters }) => (
      <TooltipProvider>
        {parameters.page ? (
          <Story />
        ) : (
          <div className="flex w-full max-w-6xl flex-col gap-4 p-6">
            <Story />
          </div>
        )}
      </TooltipProvider>
    ),
  ],
};
export default meta;
type Story = StoryObj;

/* ---------- Resumen ---------- */

const ALERTS: FinanceAlert[] = [
  { id: '1', severity: 'high', type: 'Cobro', title: 'Zamora Fitness: factura vencida hace 40 días', amount_cents: 42000, action: { label: 'Ver', href: '#' } },
  { id: '2', severity: 'medium', type: 'Banco', title: 'Ávila Spa: movimiento sin conciliar', amount_cents: 9900, action: { label: 'Conciliar', href: 'https://app.holded.com' } },
  { id: '3', severity: 'low', type: 'IVA', title: 'Ávila Dental: revisar IVA', amount_cents: null },
  { id: '4', severity: 'high', type: 'Cobro', title: 'Barcelona Gafas: recibo devuelto', amount_cents: 120000 },
  { id: '5', severity: 'medium', type: 'Coste', title: 'Coste fijo sin categoría', amount_cents: 3000 },
  { id: '6', severity: 'low', type: 'Banco', title: 'Comisión de Stripe sin asignar', amount_cents: 105 },
];

/** Una acción que lleva fuera, como conciliar en Holded, va con su flecha y se abre en otra pestaña. */
export const Alertas: Story = { render: () => <AlertsTable alerts={ALERTS} /> };
export const SinAlertas: Story = { name: 'Alertas, ninguna', render: () => <AlertsTable alerts={[]} total={0} /> };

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
            month: '2026-10',
            scored: true,
            rows: [
              { key: 'mrr', label: 'MRR', plan_cents: 2_780_000, actual_cents: 2_700_000, delta_cents: -80_000 },
              { key: 'new_mrr', label: 'MRR nuevo neto del mes', plan_cents: 210_000, actual_cents: 130_000, delta_cents: -80_000 },
              { key: 'customers', label: 'Clientes activos', plan: 96, actual: 97, delta: 1 },
            ],
            current: null,
            next_milestone: null,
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

const incompleteMonths = pnl.filter((m) => m.costs_incomplete).map((m) => m.month);

export const CuentaDeResultados: StoryObj<typeof StatementTable> = {
  name: 'Cuenta de resultados',
  args: { compare: 'prev', mode: 'amount', showAccounts: true },
  argTypes: {
    compare: { control: 'inline-radio', options: ['prev', 'yoy'], description: 'Frente al mes anterior o al mismo mes del año pasado.' },
    mode: { control: 'inline-radio', options: ['amount', 'pct'], description: 'En euros o en % sobre los ingresos.' },
    showAccounts: { control: 'boolean', description: 'El número de cuenta junto al nombre.' },
  },
  render: ({ compare, mode, showAccounts }) => {
    const s = compare === 'yoy' ? withExtraMonth(results, resultsLastYear) : results;
    return <StatementTable columns={s.columns} rows={s.rows} compare={compare} mode={mode} showAccounts={showAccounts} incompleteMonths={incompleteMonths} />;
  },
};

export const CuentaDeResultadosDoceMeses: Story = {
  name: 'Cuenta de resultados, doce meses',
  render: () => <StatementTable columns={results.columns} rows={results.rows} view="wide" incompleteMonths={incompleteMonths} />,
};

export const CuentaDeResultadosCargando: Story = {
  name: 'Cuenta de resultados, mientras llega un mes',
  render: () => {
    const s = withPendingMonth(results, '2025-10');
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
    { document_number: 'F260020', client_name: 'Burger Norte', label: null, gross_cents: 96800 },
  ],
};
const inBank = { days_overdue: 6, bucket: '1_30', flags: ['cobrado_en_banco'], deposit } as Partial<AgingDocument>;
const receivable: FinanceAging = {
  total_cents: 822779,
  estimated_real_cents: 680000,
  deposited_cents: 146800,
  expected_30d_cents: 360000,
  dso_days: 32,
  buckets: [
    { key: 'por_vencer', label: 'Por vencer', count: 2, pending_cents: 360000 },
    { key: '1_30', label: '1–30', count: 2, pending_cents: 146800 },
    { key: '31_60', label: '31–60', count: 1, pending_cents: 120000 },
    { key: 'sin_vencimiento', label: 'Sin vencimiento', count: 1, pending_cents: 200000 },
  ],
  documents: [
    invoice('F260007', 'Zamora Fitness', 120000, { date: '2026-09-17', due_date: '2026-10-01', days_overdue: 40, bucket: '31_60' }),
    invoice('F260033', 'Zamora Fitness', 60000, { date: '2026-11-28', due_date: '2026-12-28' }),
    invoice('F260031', 'Ávila Spa', 300000, { date: '2026-11-20', due_date: '2026-12-20' }),
    invoice('F260028', 'Ávila Dental', 200000, { date: '2026-11-01', due_date: null, bucket: 'sin_vencimiento' }),
    invoice('F260019', 'Burger Norte', 50000, inBank),
    invoice('F260020', 'Burger Norte', 96800, inBank),
  ],
  by_contact: [
    { contact_id: 'z', contact_name: 'Zamora Fitness', pending_cents: 180000, overdue_cents: 120000, oldest_number: 'F260007', oldest_date: '2026-09-17', max_days_overdue: 40, count: 2 },
    { contact_id: 'a', contact_name: 'Ávila Spa', pending_cents: 300000, overdue_cents: 0, oldest_number: 'F260031', oldest_date: '2026-11-20', max_days_overdue: 0, count: 1 },
    { contact_id: 'd', contact_name: 'Ávila Dental', pending_cents: 200000, overdue_cents: 0, oldest_number: 'F260028', oldest_date: '2026-11-01', max_days_overdue: 0, count: 1 },
    { contact_id: 'b', contact_name: 'Burger Norte', pending_cents: 146800, overdue_cents: 0, oldest_number: 'F260019', oldest_date: '2026-11-03', max_days_overdue: 0, count: 2 },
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
  render: () => <ReceivablesPanel aging={treasuryByMonth.payable} kind="payable" />,
};

export const CajaPorMeses: Story = {
  name: 'Caja por meses',
  render: () => <CashFlowTable data={treasuryByMonth} onPeriodClick={() => undefined} />,
};

export const DetalleDeUnMes: Story = {
  name: 'Caja, detalle de un mes',
  render: () => <CashPeriodDetail period={treasuryByMonth.periods[0]} onClose={() => undefined} />,
};

export const Colchon: Story = {
  name: 'Colchón mínimo de caja',
  parameters: { docs: { story: { inline: false, height: '340px' } } },
  render: function Render() {
    const [cents, setCents] = useState(plan.cushion_cents);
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

const milestones = plan.milestones ?? [];

export const Escenarios: Story = {
  render: function Render() {
    const [active, setActive] = useState<PlanScenarioKey>('upside');
    return <ScenarioCards compare={plan.compare ?? {}} active={active} onSelect={setActive} />;
  },
};

export const PrevisionPorMeses: Story = {
  name: 'Previsión por meses',
  render: () => <ForecastTable months={simulation('base').months} cushionCents={plan.cushion_cents} />,
};

const leversOf = ({ key: _key, label: _label, origin: _origin, ...levers }: PlanScenario): PlanLevers => levers;

export const Hipotesis: Story = {
  name: 'Hipótesis del plan',
  render: function Render() {
    const [scenario, setScenario] = useState<PlanScenarioKey>('base');
    const saved = leversOf(plan.scenarios[scenario]);
    const [levers, setLevers] = useState<PlanLevers>({ ...saved, discoveries_per_month: 110 });
    return (
      <div className="max-w-md">
        <ForecastDrivers
          scenario={scenario}
          onScenario={(s) => {
            setScenario(s);
            setLevers(leversOf(plan.scenarios[s]));
          }}
          levers={levers}
          saved={saved}
          onChange={setLevers}
          history={plan.defaults_from_history?.base}
          historyNotes={plan.defaults_from_history?.notes}
          monthsUsed={6}
          dirty={JSON.stringify(levers) !== JSON.stringify(saved)}
          onSave={() => undefined}
          onReset={() => setLevers(saved)}
          cushionCents={plan.cushion_cents}
          onCushionSave={() => undefined}
          fixedCostsMonthlyCents={plan.fixed_costs.monthly_total_cents}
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
  cost(1, 'Sueldos y Seguridad Social', 'personal', 1_850_000, 28),
  cost(2, 'Publicidad', 'comercial', 320_000, 1),
  cost(3, 'Telefonía', 'cogs_saas', 41_000, 1),
  cost(4, 'Alquiler', 'general', 110_000, 5),
  cost(5, 'Asesoría', 'general', 24_000, 12),
];

const FixedCostsList = ({ onAdd = () => undefined, onEdit = () => undefined }: { onAdd?: () => void; onEdit?: (cost: RecurringCost) => void }) => (
  <FixedCosts
    fixedCosts={{
      monthly_total_cents: 2_345_000,
      annual_total_cents: 28_140_000,
      items: costs,
      by_category: [
        { category: 'personal', label: 'Personal', monthly_cents: 1_850_000 },
        { category: 'comercial', label: 'Ventas y marketing', monthly_cents: 320_000 },
        { category: 'cogs_saas', label: 'Coste de servir (SaaS)', monthly_cents: 41_000 },
        { category: 'general', label: 'Generales y administración', monthly_cents: 134_000 },
      ],
    }}
    suggestions={plan.suggestions}
    onAdd={onAdd}
    onEdit={onEdit}
    onDelete={() => undefined}
    onAddSuggestion={() => undefined}
    onAddSuggestions={() => undefined}
  />
);

export const CostesFijos: Story = { name: 'Costes fijos', render: () => <FixedCostsList /> };

const panel = { page: true, docs: { story: { inline: false, height: '760px' } } };

function EditCost() {
  const [open, setOpen] = useState(true);
  const [cost, setCost] = useState<RecurringCost | null>({ ...costs[0], notes: 'Sube un 3 % en enero' });
  const edit = (next: RecurringCost | null) => {
    setCost(next);
    setOpen(true);
  };
  return (
    <Behind title="Previsión" description="Lo que se cuenta cada mes para saber cuánta caja quedará.">
      <FixedCostsList onAdd={() => edit(null)} onEdit={edit} />
      <RecurringCostDialog open={open} onOpenChange={setOpen} cost={cost} onSubmit={async () => undefined} />
    </Behind>
  );
}

/** Al salir con algo cambiado pregunta. Si no se puede guardar, sigue abierto con lo escrito y lo dice encima de los botones. */
export const CosteFijo: Story = { name: 'Costes fijos, editar uno', parameters: panel, render: () => <EditCost /> };

function EditMilestones() {
  const [open, setOpen] = useState(true);
  return (
    <Behind
      title="Previsión"
      description="Lo que se cuenta cada mes para saber cuánta caja quedará."
      actions={
        <Button variant="outline" onClick={() => setOpen(true)}>
          Editar hitos
        </Button>
      }
    >
      <MilestoneProgress milestone={nextMilestone} />
      <MilestonesDialog open={open} onOpenChange={setOpen} milestones={milestones} onSubmit={async () => undefined} />
    </Behind>
  );
}

export const Hitos: Story = { name: 'Hitos, editarlos', parameters: panel, render: () => <EditMilestones /> };

const nextMilestone = { month: '2026-12', arr_cents: 35_000_000, arr_now_cents: 32_400_000, progress_bp: 9257, required_new_mrr_cents: 216_667 };

export const SiguienteHito: Story = {
  name: 'Siguiente hito',
  render: () => (
    <div className="flex max-w-xl flex-col gap-8">
      <MilestoneProgress milestone={nextMilestone} />
      <MilestoneProgress milestone={null} />
    </div>
  ),
};
