import type {
  CashPeriod,
  CashPeriodLine,
  CashTableRow,
  FinanceAging,
  FinanceOverview,
  FinancePlan,
  FinanceTreasury,
  PlanCompareRow,
  PlanMonth,
  PlanScenario,
  PlanScenarioKey,
  PlanSimulation,
  PnlMonth,
  StatementColumn,
  StatementRow,
} from '@autonexhub/react';

/**
 * Las cuentas de una empresa inventada, para las historias de Finanzas. Todo sale de estas pocas cifras redondas, en
 * euros: así las sumas cuadran y no son de nadie.
 */
const MONTHS = ['2025-10', '2025-11', '2025-12', '2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10'];
const SUBSCRIPTIONS = [16_400, 17_200, 18_000, 18_700, 19_600, 20_300, 21_100, 22_000, 22_600, 23_500, 24_600, 25_700, 27_000];
const USAGE = [1_900, 2_100, 2_300, 1_900, 2_400, 2_600, 2_500, 2_800, 3_000, 2_700, 2_900, 3_100, 3_300];
const SERVICES = [5_000, 9_000, 4_500, 12_000, 6_000, 7_500, 1_000, 8_200, 5_400, 10_000, 0, 6_800, 7_600];
const PAYROLL = [15_000, 15_000, 15_000, 15_000, 15_000, 15_000, 18_500, 18_500, 18_500, 18_500, 18_500, 18_500, 18_500];
const ADS = [2_400, 2_400, 3_100, 1_800, 2_600, 2_600, 3_900, 2_800, 2_800, 2_200, 1_400, 3_300, 3_200];
const BALANCES = [48_000, 52_500, 51_200, 61_800, 62_900, 66_400, 58_300, 60_700, 62_100, 70_500, 66_900, 74_200, 82_400];
const AI = 0.22;
const PHONE = 0.06;
const SUBCONTRACT = 0.3;
const TOOLS = 1_100;
const OFFICE = 1_800;
const BANK_FEES = 90;
const CUSHION = 30_000;
const TODAY = '2026-11-06';

const cents = (euros: number) => Math.round(euros * 100);
const sum = (values: number[]) => values.reduce((total, v) => total + v, 0);
const NAMES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const nameOf = (month: string) => `${NAMES[+month.slice(5) - 1]}-${month.slice(0, 4)}`;
const addMonths = (month: string, n: number) => new Date(Date.UTC(+month.slice(0, 4), +month.slice(5) - 1 + n)).toISOString().slice(0, 7);
const addDays = (day: string, n: number) => new Date(Date.parse(day) + n * 86_400_000).toISOString().slice(0, 10);

const freshness = { as_of: '2026-11-06 00:00', last_sync_at: '2026-11-06 02:12', last_closed_month: '2026-10' };

/* ---------- Cuenta de resultados ---------- */

type Amounts = number[];
const each = (value: (i: number) => number): Amounts => MONTHS.map((_, i) => cents(value(i)));
const plus = (...rows: Amounts[]): Amounts => MONTHS.map((_, i) => sum(rows.map((r) => r[i])));
const minus = (a: Amounts, b: Amounts): Amounts => a.map((v, i) => v - b[i]);

const recurring = each((i) => SUBSCRIPTIONS[i]);
const usage = each((i) => USAGE[i]);
const setup = each((i) => SERVICES[i] * 0.6);
const custom = each((i) => SERVICES[i] * 0.4);
const services = plus(setup, custom);
const revenue = plus(recurring, usage, services);
const ai = each((i) => (SUBSCRIPTIONS[i] + USAGE[i]) * AI);
const phone = each((i) => (SUBSCRIPTIONS[i] + USAGE[i]) * PHONE);
const subcontract = each((i) => SERVICES[i] * SUBCONTRACT);
const costToServe = plus(ai, phone, subcontract);
const gross = minus(revenue, costToServe);
const ads = each((i) => ADS[i]);
const tools = each(() => TOOLS);
const office = each(() => OFFICE);
const payroll = each((i) => PAYROLL[i]);
const opex = plus(ads, tools, office, payroll);
const ebitda = minus(gross, opex);
const bank = each(() => BANK_FEES);
const result = minus(ebitda, bank);

type Line = [key: string, label: string, kind: StatementRow['kind'], parent: string | null, values: Amounts | [part: Amounts, whole: Amounts]];
const LINES: Line[] = [
  ['revenue', 'Ingresos', 'subtotal', null, revenue],
  ['revenue.recurring', 'Recurrente', 'revenue', 'revenue', recurring],
  ['account:70500001', 'Suscripciones', 'revenue', 'revenue.recurring', recurring],
  ['revenue.usage', 'Consumo', 'revenue', 'revenue', usage],
  ['account:70500002', 'Minutos de más', 'revenue', 'revenue.usage', usage],
  ['revenue.services', 'Servicios', 'revenue', 'revenue', services],
  ['account:70500003', 'Puesta en marcha', 'revenue', 'revenue.services', setup],
  ['account:70500004', 'Desarrollos a medida', 'revenue', 'revenue.services', custom],
  ['cost_to_serve', 'Coste de servir', 'cost', null, costToServe],
  ['cost_to_serve.subscriptions', 'Suscripciones y consumo', 'cost', 'cost_to_serve', plus(ai, phone)],
  ['account:62900001', 'Voz e inteligencia artificial', 'cost', 'cost_to_serve.subscriptions', ai],
  ['account:62900002', 'Telefonía', 'cost', 'cost_to_serve.subscriptions', phone],
  ['cost_to_serve.services', 'Servicios', 'cost', 'cost_to_serve', subcontract],
  ['account:60700000', 'Trabajos de otras empresas', 'cost', 'cost_to_serve.services', subcontract],
  ['contribution', 'Margen bruto', 'subtotal', null, gross],
  ['contribution_pct', 'Margen bruto %', 'pct', 'contribution', [gross, revenue]],
  ['opex', 'Gastos de explotación', 'cost', null, opex],
  ['opex.sm', 'Ventas y marketing', 'cost', 'opex', ads],
  ['account:62700000', 'Publicidad', 'cost', 'opex.sm', ads],
  ['opex.rnd', 'I+D', 'cost', 'opex', tools],
  ['account:62900003', 'Programas', 'cost', 'opex.rnd', tools],
  ['opex.ga', 'Generales y administración', 'cost', 'opex', office],
  ['account:62300000', 'Asesoría y oficina', 'cost', 'opex.ga', office],
  ['opex.personnel', 'Personal', 'cost', 'opex', payroll],
  ['account:64000000', 'Sueldos y Seguridad Social', 'cost', 'opex.personnel', payroll],
  ['ebitda', 'EBITDA', 'subtotal', null, ebitda],
  ['ebitda_pct', 'Margen EBITDA %', 'pct', 'ebitda', [ebitda, revenue]],
  ['financial', 'Gastos financieros', 'cost', null, bank],
  ['net_result', 'Resultado', 'subtotal', null, result],
];

/** La cuenta de resultados de los meses entre `first` y `last` (posiciones de `MONTHS`), con el trimestre, el año y la variación. */
function statement(first: number, last: number): { columns: StatementColumn[]; rows: StatementRow[] } {
  const months = MONTHS.slice(first, last + 1);
  const end = MONTHS[last];
  const year = end.slice(0, 4);
  const at = (from: string, to: string) => MONTHS.map((_, i) => i).filter((i) => MONTHS[i] >= from && MONTHS[i] <= to);
  const quarterStart = `${year}-${String(Math.floor((+end.slice(5) - 1) / 3) * 3 + 1).padStart(2, '0')}`;
  const column = (key: string, label: string, type: StatementColumn['type'], from: string, to = from): StatementColumn => ({
    key, label, type, from, to, source: type === 'month' ? 'holded' : null,
  });
  const columns = [
    ...months.map((m) => column(m, nameOf(m), 'month', m)),
    column('QTD', `4T ${year} (hasta octubre)`, 'quarter', quarterStart, end),
    column('YTD', `YTD ${year}`, 'ytd', `${year}-01`, end),
    ...(last > 0 ? [column('prev', nameOf(MONTHS[last - 1]), 'prev', MONTHS[last - 1]), column('delta', 'Δ', 'delta', MONTHS[last - 1], end)] : []),
  ];
  const value = (values: Amounts | [Amounts, Amounts], c: StatementColumn): number => {
    const total = (row: Amounts) => (c.type === 'delta' ? row[last] - row[last - 1] : sum(at(c.from, c.to).map((i) => row[i])));
    if (typeof values[0] === 'number') return total(values as Amounts);
    const [part, whole] = values as [Amounts, Amounts];
    if (c.type === 'delta') return part[last] / whole[last] - part[last - 1] / whole[last - 1];
    return total(part) / total(whole);
  };
  return {
    columns,
    rows: LINES.map(([key, label, kind, parent, values]) => ({
      key,
      label,
      kind,
      parent,
      level: key.startsWith('account:') ? 3 : parent ? 1 : 0,
      values: columns.map((c) => value(values, c)),
      ...(key.startsWith('account:') && { account: key.slice(8) }),
    })),
  };
}

export const results = statement(1, 12);
/** La misma cuenta un año antes: trae octubre de 2025, que `results` no tiene. */
export const resultsLastYear = statement(0, 0);

/** Los doce últimos meses cerrados. Al último le faltan compras por apuntar. */
export const pnl: PnlMonth[] = MONTHS.slice(1).map((month, k) => {
  const i = k + 1;
  return {
    month,
    revenue: { recurring: recurring[i], usage: usage[i], services: services[i], other: 0 },
    revenue_cents: revenue[i],
    cost_to_serve_cents: costToServe[i],
    opex_cents: opex[i],
    costs_cents: costToServe[i] + opex[i] + bank[i],
    ebitda_cents: ebitda[i],
    result_cents: result[i],
    source: 'holded',
    costs_incomplete: month === '2026-10',
  };
});

/* ---------- Tesorería ---------- */

type Move = [type: string, label: string, euros: number, day: number];
const TYPES: [key: string, label: string][] = [
  ['collections_invoices', 'Cobro de facturas emitidas'],
  ['collections_recurring', 'Cuotas recurrentes'],
  ['collections_services', 'Servicios y consumo previstos'],
  ['payments_suppliers', 'Pago a proveedores'],
  ['payments_fixed', 'Costes fijos'],
  ['payments_payroll', 'Personal'],
  ['payments_cost_to_serve', 'Coste de servir'],
  ['vat', 'IVA (modelo 303)'],
];
const isIn = (type: string) => type.startsWith('collections');

function periods(starts: string[], labels: string[], moves: Move[][]): CashPeriod[] {
  let balance = cents(BALANCES[12]);
  return starts.map((start, i) => {
    const lines: CashPeriodLine[] = moves[i].map(([type, label, euros, day]) => ({
      kind: type === 'collections_invoices' ? 'invoice' : type === 'vat' ? 'vat' : isIn(type) ? 'recurring_billing' : 'fixed_cost',
      type,
      direction: isIn(type) ? 'in' : 'out',
      label,
      amount_cents: cents(euros),
      date: addDays(start, day),
      href: type === 'collections_invoices' ? '#' : null,
      is_estimate: type !== 'collections_invoices',
    }));
    const total = (keep: (l: CashPeriodLine) => boolean) => sum(lines.filter(keep).map((l) => l.amount_cents));
    const opening = balance;
    const inCents = total((l) => l.direction === 'in');
    const outCents = total((l) => l.direction === 'out');
    const pending = total((l) => l.type === 'collections_invoices');
    balance += inCents - outCents;
    return {
      start,
      end: addDays(starts[i + 1] ?? addDays(start, i && starts[1] < addDays(starts[0], 8) ? 7 : 31), -1),
      label: labels[i],
      opening_cents: opening,
      in_cents: inCents,
      out_cents: outCents,
      net_cents: inCents - outCents,
      closing_cents: balance,
      below_cushion: balance < cents(CUSHION),
      by_type: Object.fromEntries(TYPES.map(([key]) => [key, total((l) => l.type === key)])),
      in_pending_cents: pending,
      in_forecast_cents: inCents - pending,
      lines,
    };
  });
}

const NEXT = Array.from({ length: 12 }, (_, i) => addMonths('2026-11', i));
const INVOICES: Move[] = [
  ['collections_invoices', 'F260031 de Clínica Centro', 9_800, 9],
  ['collections_invoices', 'F260028 de Piscinas Levante', 7_200, 14],
  ['collections_invoices', 'F260019 de Gimnasio Norte (vencida)', 3_400, 6],
  ['collections_invoices', 'F260033 de Atlas Fitness', 6_100, 21],
];
const VAT: Record<string, number> = { '01': 14_200, '04': 11_600, '07': 12_900, '10': 13_800 };
const byMonth = periods(
  NEXT.map((m) => `${m}-01`),
  NEXT.map(nameOf),
  NEXT.map((month, i) => {
    const fees = i === 0 ? 8_400 : 30_000 + i * 1_450;
    const vat = VAT[month.slice(5)];
    return [
      ...(i === 0 ? INVOICES : []),
      ['collections_recurring', `Cuotas de ${nameOf(month)}`, fees, 4],
      ...(i === 0 ? [] : [['collections_services', 'Servicios y consumo', 7_500 + (i % 3) * 1_800, 17] as Move]),
      ...(i === 0 ? [['payments_suppliers', 'Compras pendientes', 4_300, 12] as Move] : []),
      ['payments_payroll', 'Sueldos y Seguridad Social', i < 5 ? 18_500 : 22_000, 27],
      ['payments_fixed', 'Publicidad, programas y oficina', 6_100, 0],
      ['payments_cost_to_serve', 'Voz, inteligencia artificial y telefonía', 8_500 + i * 420, 29],
      ...(vat ? [['vat', 'IVA (modelo 303)', vat, 19] as Move] : []),
    ];
  }),
);

const WEEKS = Array.from({ length: 13 }, (_, i) => addDays('2026-11-02', i * 7));
const WEEK_IN = [11_800, 13_600, 9_300, 2_100, 31_400, 3_200, 4_600, 1_200, 33_900, 5_100, 3_800, 2_700, 35_200];
const WEEK_OUT = [6_100, 4_300, 2_200, 27_100, 6_100, 1_900, 2_400, 27_800, 6_100, 1_700, 16_400, 28_300, 6_100];
const byWeek = periods(
  WEEKS,
  WEEKS.map((w) => {
    const end = addDays(w, 6);
    const name = (d: string) => NAMES[+d.slice(5, 7) - 1];
    return name(w) === name(end) ? `${+w.slice(8)}–${+end.slice(8)} ${name(end)}` : `${+w.slice(8)} ${name(w)} – ${+end.slice(8)} ${name(end)}`;
  }),
  WEEKS.map((_, i) => [
    [i < 3 ? 'collections_invoices' : 'collections_recurring', 'Cobros', WEEK_IN[i], 2],
    ['payments_fixed', 'Pagos', WEEK_OUT[i], 4],
  ]),
);

function cashTable(all: CashPeriod[]): FinanceTreasury['table'] {
  const row = (key: string, label: string, level: number, value: (p: CashPeriod) => number, children?: CashTableRow[]): CashTableRow => ({
    key,
    label,
    level,
    values: all.map(value),
    ...(children && { children }),
  });
  const detail = (incoming: boolean) => TYPES.filter(([key]) => isIn(key) === incoming).map(([key, label]) => row(key, label, 1, (p) => p.by_type?.[key] ?? 0));
  return {
    columns: all.map(({ start, end, label }) => ({ start, end, label })),
    rows: [
      row('opening', 'Saldo inicial', 0, (p) => p.opening_cents ?? 0),
      row('collections', 'Cobros', 0, (p) => p.in_cents, detail(true)),
      row('payments', 'Pagos', 0, (p) => p.out_cents, detail(false)),
      row('net', 'Flujo neto', 0, (p) => p.net_cents ?? 0),
      row('closing', 'Saldo final', 0, (p) => p.closing_cents),
    ],
  };
}

const nothingDue: FinanceAging = {
  total_cents: 0,
  estimated_real_cents: 0,
  dso_days: null,
  buckets: [
    ['por_vencer', 'Por vencer'],
    ['1_30', '1–30 días'],
    ['31_60', '31–60 días'],
    ['61_90', '61–90 días'],
    ['90_mas', 'Más de 90 días'],
  ].map(([key, label]) => ({ key: key as FinanceAging['buckets'][number]['key'], label, count: 0, pending_cents: 0 })),
  documents: [],
  by_contact: [],
};

const treasury = (horizon: FinanceTreasury['horizon'], all: CashPeriod[]): FinanceTreasury => {
  const low = all.reduce((min, p) => (p.closing_cents < min.closing_cents ? p : min));
  return {
    freshness,
    horizon,
    scenario: 'base',
    as_of: TODAY,
    opening_cents: cents(BALANCES[12]),
    cushion_cents: cents(CUSHION),
    headline: '',
    breach: null,
    low_point: { period_start: low.start, label: low.label, balance_cents: low.closing_cents, reason: null },
    periods: all,
    table: cashTable(all),
    how: [],
    receivable: nothingDue,
    payable: nothingDue,
  };
};
export const treasuryByMonth = treasury('months', byMonth);
export const treasuryByWeek = treasury('weeks', byWeek);

/* ---------- Plan ---------- */

const HORIZON = Array.from({ length: 14 }, (_, i) => addMonths('2026-11', i));
const SCENARIOS: Record<PlanScenarioKey, { label: string; calls: number; churn: number; price: number }> = {
  downside: { label: 'Infierno', calls: 50, churn: 3, price: 280 },
  base: { label: 'Tierra', calls: 90, churn: 2, price: 300 },
  upside: { label: 'Cielo', calls: 140, churn: 1.5, price: 300 },
};
const DEMO = 0.3;
const PROPOSAL = 0.12;
const CLOSE = 0.06;
const closes = (key: PlanScenarioKey) => Math.round(SCENARIOS[key].calls * CLOSE * 10) / 10;
/** La misma contratación que sube los sueldos en Tesorería. */
const HIRE = { role: 'Soporte', monthly: 3_500, from: '2027-04' };

function planMonths(key: PlanScenarioKey): PlanMonth[] {
  const { churn, price } = SCENARIOS[key];
  let mrr = SUBSCRIPTIONS[12];
  let balance = BALANCES[12];
  return HORIZON.map((month) => {
    mrr = mrr * (1 - churn / 100) + closes(key) * price;
    const income = mrr * 1.12 + 6_000;
    const serve = mrr * 1.12 * (AI + PHONE) + 6_000 * SUBCONTRACT;
    const fixed = 24_600 + (month >= HIRE.from ? HIRE.monthly : 0);
    balance += income - serve - fixed;
    return {
      month,
      mrr_cents: cents(mrr),
      arr_cents: cents(mrr) * 12,
      revenue_cents: cents(income),
      cost_to_serve_cents: cents(serve),
      opex_cents: cents(fixed),
      costs_cents: cents(serve) + cents(fixed),
      ebitda_cents: cents(income) - cents(serve) - cents(fixed),
      net_cents: cents(income) - cents(serve) - cents(fixed),
      cash_in_cents: cents(income),
      cash_out_cents: cents(serve) + cents(fixed),
      closing_cents: cents(balance),
    };
  });
}
const PLAN = { downside: planMonths('downside'), base: planMonths('base'), upside: planMonths('upside') };

/** La previsión de un escenario, con los otros dos para compararlos. */
export const simulation = (scenario: PlanScenarioKey): PlanSimulation => ({
  scenario,
  opening_cents: cents(BALANCES[12]),
  cushion_cents: cents(CUSHION),
  months: PLAN[scenario],
  answers: { cash_out: null, runway_months: null, below_cushion: null, break_even: null, mrr_in_12_cents: PLAN[scenario][11].mrr_cents, sentences: [] },
  others: Object.fromEntries(Object.entries(PLAN).filter(([key]) => key !== scenario)),
});

const levers = (key: PlanScenarioKey): PlanScenario => {
  const { label, calls, churn, price } = SCENARIOS[key];
  return {
    key,
    label,
    origin: 'saved',
    new_customers_per_month: closes(key),
    arpa_new_cents: cents(price),
    churn_pct: churn,
    services_cents_per_month: cents(6_000),
    usage_cents_per_month: cents(3_000),
    cost_to_serve_pct: 28,
    dso_days: 28,
    hires: [{ role: HIRE.role, monthly_cents: cents(HIRE.monthly), start_month: HIRE.from }],
    discoveries_per_month: calls,
    demo_rate: DEMO,
    proposal_rate: PROPOSAL,
    close_rate: CLOSE,
    centers_per_close: 1,
    cents_per_center_month: cents(price),
  };
};

const compared = (key: PlanScenarioKey): PlanCompareRow => {
  const { label, calls, churn, price } = SCENARIOS[key];
  const months = PLAN[key];
  const last = months[months.length - 1];
  const low = months.reduce((min, m) => (m.closing_cents < min.closing_cents ? m : min));
  const losing = months.some((m) => m.ebitda_cents < 0);
  return {
    label,
    month: last.month,
    discoveries_per_month: calls,
    closes_per_month: closes(key),
    customers_dec: Math.round((last.mrr_cents / cents(price)) * (1 - churn / 100)),
    mrr_dec_cents: last.mrr_cents,
    arr_dec_cents: last.arr_cents ?? 0,
    arr_target_pct: Math.round(((last.arr_cents ?? 0) / cents(600_000)) * 100),
    costs_monthly_cents: last.costs_cents,
    ebitda_dec_cents: last.ebitda_cents,
    cash_min_cents: low.closing_cents,
    cash_min_month: low.month,
    break_even_month: losing ? null : months[0].month,
    break_even_already: !losing,
  };
};

export const plan: FinancePlan = {
  freshness,
  scenarios: { downside: levers('downside'), base: levers('base'), upside: levers('upside') },
  defaults_from_history: {
    months_used: 6,
    from: '2026-05',
    to: '2026-10',
    base: { key: 'base', new_customers_per_month: 4, arpa_new_cents: cents(290), churn_pct: 2.4, services_cents_per_month: cents(6_300), usage_cents_per_month: cents(3_000), cost_to_serve_pct: 28, dso_days: 31 },
    notes: ['Media de los seis últimos meses: de mayo a octubre de 2026.'],
  },
  cushion_cents: cents(CUSHION),
  fixed_costs: { monthly_total_cents: cents(24_600), items: [], by_category: [] },
  suggestions: [
    { supplier: 'Telefonía Ejemplo', category: 'cogs_saas', category_label: 'Coste de servir (SaaS)', avg_monthly_cents: cents(410), months_seen: 6, last_seen: '2026-10' },
    { supplier: 'Asesoría Ruiz', category: 'general', category_label: 'Generales y administración', avg_monthly_cents: cents(240), months_seen: 6, last_seen: '2026-10' },
    { supplier: 'Anuncios Online', category: 'comercial', category_label: 'Ventas y marketing', avg_monthly_cents: cents(1_150), months_seen: 5, last_seen: '2026-09' },
  ],
  horizon_to: HORIZON[HORIZON.length - 1],
  milestones: [
    { month: '2026-12', arr_cents: cents(350_000), label: null },
    { month: '2027-06', arr_cents: cents(450_000), label: null },
    { month: '2027-12', arr_cents: cents(600_000), label: null },
  ],
  actual_arr: MONTHS.slice(1).map((month, i) => ({ month, arr_cents: recurring[i + 1] * 12 })),
  compare: { downside: compared('downside'), base: compared('base'), upside: compared('upside') },
};

/* ---------- Resumen ---------- */

const closings = (key: PlanScenarioKey) => PLAN[key].slice(0, 12).map(({ month, closing_cents }) => ({ month, closing_cents }));

export const cash: FinanceOverview['cash'] = {
  balance_cents: cents(BALANCES[12]),
  as_of: TODAY,
  cushion_cents: cents(CUSHION),
  actual: MONTHS.slice(5).map((month, i) => ({ date: `${month}-28`, balance_cents: cents(BALANCES[i + 5]) })),
  forecast: closings('base'),
  forecast_scenarios: { downside: closings('downside'), base: closings('base'), upside: closings('upside') },
};
