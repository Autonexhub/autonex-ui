import type { Meta, StoryObj } from '@storybook/react';
import {
  AlertsTable,
  CashPeriodDetail,
  FixedCosts,
  ReceivablesPanel,
  TooltipProvider,
  type AgingDocument,
  type CashPeriod,
  type FinanceAging,
  type FinanceAlert,
  type FinancePlan,
  type RecurringCost,
} from '@autonexhub/react';

/**
 * Orden por cabecera en las tablas de Finanzas del paquete (estado interno, sin props): clic en la cabecera
 * asc → desc → sin orden (sin orden, el que manda la API). Textos en español sin tildes ni mayúsculas
 * («Ávila» junto a «avila»), números como números y los vacíos siempre al final, en los dos sentidos.
 */
const meta: Meta = {
  title: '3-Organisms/FinanceSorting',
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <TooltipProvider>
        <div className="w-full max-w-6xl space-y-4 bg-background p-6">
          <Story />
        </div>
      </TooltipProvider>
    ),
  ],
};
export default meta;
type Story = StoryObj;

const ALERTS: FinanceAlert[] = [
  { id: '1', severity: 'high', type: 'Cobro', title: 'Zamora Fitness: factura vencida hace 40 días', amount_cents: 42000, action: { label: 'Ver', href: '#' } },
  { id: '2', severity: 'medium', type: 'Banco', title: 'Ávila Spa: movimiento sin conciliar', amount_cents: 9900, action: { label: 'Conciliar', href: '#' } },
  { id: '3', severity: 'low', type: 'IVA', title: 'avila dental: revisar IVA', amount_cents: null },
  { id: '4', severity: 'high', type: 'Cobro', title: 'Barcelona Gafas: SEPA devuelto', amount_cents: 120000 },
  { id: '5', severity: 'medium', type: 'Coste', title: 'Coste fijo sin categoría', amount_cents: 3000 },
  { id: '6', severity: 'low', type: 'Banco', title: 'Comisión de Stripe sin asignar', amount_cents: 105 },
];

/** Tipo, descripción e importe ordenan la lista entera antes de plegarla en 5. */
export const AlertasOrdenables: Story = { name: 'AlertsTable · ordenable', render: () => <AlertsTable alerts={ALERTS} /> };

const PERIOD = {
  start: '2026-12-01',
  end: '2026-12-31',
  label: 'Diciembre 2026',
  closing_cents: 976100,
  in_cents: 571900,
  out_cents: -180000,
  opening_cents: 584200,
  net_cents: 391900,
  lines: [
    { kind: 'invoice', direction: 'in', label: 'Zamora Fitness · F-10', amount_cents: 42000, date: '2026-12-20', href: null },
    { kind: 'recurring_billing', direction: 'in', label: 'Ávila Spa', amount_cents: 409900, date: null, href: null, is_estimate: true },
    { kind: 'invoice', direction: 'in', label: 'avila dental · F-2', amount_cents: 120000, date: '2026-12-05', href: null },
    { kind: 'fixed_cost', direction: 'out', label: 'Alquiler oficina', amount_cents: -120000, date: '2026-12-01', href: null },
    { kind: 'purchase', direction: 'out', label: 'Hosting', amount_cents: -60000, date: '2026-12-15', href: null },
  ],
} as unknown as CashPeriod;

/** Concepto, fecha e importe ordenan cobros y pagos a la vez; sin fecha, al final. */
export const DetalleDePeriodoOrdenable: Story = {
  name: 'CashPeriodDetail · ordenable',
  render: () => <CashPeriodDetail period={PERIOD} onClose={() => undefined} />,
};

const cost = (id: number, name: string, category: RecurringCost['category'], cents: number, day: number): RecurringCost => ({
  id,
  name,
  category,
  amount_cents: cents,
  vat_basis_points: 2100,
  frequency: 'monthly',
  day_of_month: day,
  months_of_year: [],
  start_month: '2026-01',
  end_month: null,
  active: true,
  notes: '',
});
const COSTS = [
  cost(1, 'Zoom', 'general', 1500, 5),
  cost(2, 'Álava Gestoría', 'general', 9000, 20),
  cost(3, 'agua', 'general', 3000, 1),
  cost(4, 'Nómina Ana', 'personal', 250000, 28),
  cost(5, 'Autónomo socio', 'personal', 30000, 1),
];
const FIXED: FinancePlan['fixed_costs'] = {
  monthly_total_cents: COSTS.reduce((s, c) => s + c.amount_cents, 0),
  items: COSTS,
  by_category: [
    { category: 'personal', label: 'Personal', monthly_cents: 280000 },
    { category: 'general', label: 'Generales y administración', monthly_cents: 13500 },
  ],
} as FinancePlan['fixed_costs'];

/** Coste, día e importe ordenan dentro de cada categoría; las categorías no se mueven. */
export const CostesFijosOrdenables: Story = {
  name: 'FixedCosts · ordenable',
  render: () => (
    <FixedCosts fixedCosts={FIXED} suggestions={[]} onAdd={() => {}} onEdit={() => {}} onDelete={() => {}} onAddSuggestion={() => {}} />
  ),
};

const doc = (p: Partial<AgingDocument> & { number: string; contact_name: string }): AgingDocument => ({
  holded_id: p.number,
  date: '2026-10-01',
  due_date: '2026-10-31',
  total_cents: 10000,
  pending_cents: 10000,
  days_overdue: 0,
  bucket: 'por_vencer',
  payment_method: null,
  flags: [],
  ...p,
});

const AGING: FinanceAging = {
  total_cents: 600000,
  estimated_real_cents: 600000,
  expected_30d_cents: 300000,
  dso_days: 32,
  buckets: [
    { key: 'por_vencer', label: 'Por vencer', count: 1, pending_cents: 300000 },
    { key: '31_60', label: '31–60', count: 1, pending_cents: 100000 },
    { key: 'sin_vencimiento', label: 'Sin vencimiento', count: 1, pending_cents: 200000 },
  ],
  documents: [
    doc({ number: 'F-1', contact_name: 'Zamora Fitness', pending_cents: 100000, days_overdue: 40, due_date: '2026-10-01', bucket: '31_60' }),
    doc({ number: 'F-2', contact_name: 'Ávila Spa', pending_cents: 300000, date: '2026-11-20', due_date: '2026-12-20' }),
    doc({ number: 'F-3', contact_name: 'avila dental', pending_cents: 200000, date: '2026-11-01', due_date: null, bucket: 'sin_vencimiento' }),
  ],
  by_contact: [
    { contact_id: 'z', contact_name: 'Zamora Fitness', pending_cents: 100000, overdue_cents: 100000, oldest_number: 'F-1', oldest_date: '2026-09-01', max_days_overdue: 40, count: 1 },
    { contact_id: 'a', contact_name: 'Ávila Spa', pending_cents: 300000, overdue_cents: 0, oldest_number: 'F-2', oldest_date: '2026-11-20', max_days_overdue: 0, count: 1 },
    { contact_id: 'd', contact_name: 'avila dental', pending_cents: 200000, overdue_cents: 0, oldest_number: 'F-3', oldest_date: '2026-11-01', max_days_overdue: 0, count: 1 },
  ],
  methods_by_contact: { z: { method: 'sepa', organization_id: 1 }, a: { method: 'transfer', organization_id: 2 } },
};

/** Cliente, pendiente, vencido, más antigua, método y estado ordenan la tabla por cliente. */
export const CobrosPorClienteOrdenable: Story = {
  name: 'ReceivablesPanel · tabla por cliente ordenable',
  render: () => <ReceivablesPanel aging={AGING} kind="receivable" />,
};
