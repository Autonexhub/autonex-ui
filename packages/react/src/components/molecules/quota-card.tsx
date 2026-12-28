import { useId } from "react";
import { formatNumber, formatPercent } from "../../lib/format";
import { cn } from "../../lib/utils";
import { Field, FieldGroup, FieldLabel } from "../ui/field";
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "../ui/popover";
import { Progress } from "../ui/progress";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "../ui/sidebar";

export interface QuotaView {
  pack_minutes: number;
  minutes_used: number;
  extra_minutes: number;
  pack_name: string | null;
  /** YYYY-MM-DD — inicio del ciclo actual de la barra (su día del mes es el corte). */
  period_start?: string | null;
  per_org?: Array<{ id: number; name: string; minutes_used: number; pack_minutes: number; pack_name: string | null }>;
}

export interface QuotaLabels {
  orgsWithPack: (count: number) => string;
  monthlyCycle: string;
  renewsIn: (days: number) => string;
  overPlan: (minutes: string) => string;
  remaining: (minutes: string) => string;
  a11yOverPlan: (minutes: string) => string;
  a11yRemaining: (minutes: string) => string;
  globalTitle: string;
  title: string;
  currentMonth: string;
  used: string;
  /** «1.247 de 2.000 min, 62 %»: los tres llegan ya escritos. */
  usedValue: (used: string, total: string, pct: string) => string;
  perOrg: (count: number) => string;
}

export const defaultQuotaLabels: QuotaLabels = {
  orgsWithPack: (n) => `${n} ${n === 1 ? "organización con pack" : "organizaciones con pack"}`,
  monthlyCycle: "Ciclo mensual",
  renewsIn: (d) => `Se renueva en ${d} ${d === 1 ? "día" : "días"}`,
  overPlan: (m) => `+${m} min sobre el plan`,
  remaining: (m) => `${m} min restantes`,
  a11yOverPlan: (m) => `${m} minutos sobre el plan`,
  a11yRemaining: (m) => `${m} minutos restantes`,
  globalTitle: "Cuota global (todas las organizaciones con pack)",
  title: "Cuota",
  currentMonth: "Mes en curso",
  used: "Consumido",
  usedValue: (used, total, pct) => `${used} de ${total} min, ${pct}`,
  perOrg: (n) => `Por organización (${n})`,
};

const whole = (n: number) => formatNumber(Math.round(n), { maximumFractionDigits: 0 });

/** Días hasta el próximo corte: el día del mes en que empezó el ciclo en curso. Sin ese dato, null. */
function daysUntilRenewal(periodStart: string | null | undefined, today = new Date()): number | null {
  if (!periodStart) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(periodStart);
  if (!m) return null;
  const cutoffDay = Number(m[3]);
  if (!cutoffDay) return null;

  const base = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const clamp = (y: number, mo: number) => {
    const last = new Date(y, mo + 1, 0).getDate();
    return new Date(y, mo, Math.min(cutoffDay, last));
  };
  let next = clamp(base.getFullYear(), base.getMonth());
  if (next <= base) next = clamp(base.getFullYear(), base.getMonth() + 1);
  return Math.round((next.getTime() - base.getTime()) / 86_400_000);
}

interface QuotaCardProps {
  view: QuotaView;
  /** Solo para stories/tests: fija "hoy" para que el cálculo de días sea estable. */
  today?: Date;
  /** Textos (por defecto, español). La app los inyecta traducidos. */
  labels?: QuotaLabels;
}

/** Los minutos que quedan del plan, en el pie de la barra lateral. Al pulsar, lo consumido (y, al equipo, cada organización). */
export function QuotaCard({ view: data, today, labels: l = defaultQuotaLabels }: QuotaCardProps) {
  const { isMobile } = useSidebar();
  const orgs = data.per_org;
  const total = data.pack_minutes ?? 0;
  if (total <= 0) return null;
  const used = Math.round(data.minutes_used);
  const extra = Math.round(data.extra_minutes);
  const over = extra > 0;
  const pct = Math.min(100, Math.round((used / total) * 100));
  const tone = quotaTone(pct, over);
  const minutes = whole(over ? extra : Math.max(0, total - used));

  const days = orgs ? null : daysUntilRenewal(data.period_start, today);
  const subline = orgs ? l.orgsWithPack(orgs.length) : days === null ? l.monthlyCycle : l.renewsIn(days);

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <Popover>
          <PopoverTrigger asChild>
            <SidebarMenuButton
              type="button"
              size="lg"
              aria-label={over ? l.a11yOverPlan(minutes) : l.a11yRemaining(minutes)}
              className="data-[state=open]:bg-sidebar-accent"
            >
              <ProgressRing pct={pct} tone={tone} />
              <div className="grid flex-1 text-left leading-tight">
                <span className={cn("truncate font-medium text-foreground tabular-nums", over && "text-destructive")}>
                  {over ? l.overPlan(minutes) : l.remaining(minutes)}
                </span>
                <span className="truncate text-xs text-muted-foreground">{subline}</span>
              </div>
            </SidebarMenuButton>
          </PopoverTrigger>
          <PopoverContent className={orgs ? "w-96" : "w-80"} align="end" side={isMobile ? "top" : "right"}>
            <PopoverHeader>
              <PopoverTitle>{orgs ? l.globalTitle : (data.pack_name ?? l.title)}</PopoverTitle>
              <PopoverDescription>{l.currentMonth}</PopoverDescription>
            </PopoverHeader>
            <QuotaBar label={l.used} used={used} total={total} tone={tone} labels={l} />
            {over && <p className="text-destructive tabular-nums">{l.overPlan(minutes)}</p>}
            {orgs && orgs.length > 0 && (
              <div className="flex min-h-0 flex-col gap-3">
                <p className="text-muted-foreground">{l.perOrg(orgs.length)}</p>
                <FieldGroup className="relative -mr-4 max-h-[40vh] scroll-fade-y scroll-fade-6 gap-4 overflow-y-auto pr-4">
                  {orgs.map((o) => (
                    <QuotaBar
                      key={o.id}
                      label={o.name}
                      used={o.minutes_used}
                      total={o.pack_minutes}
                      tone={quotaTone(o.pack_minutes > 0 ? (o.minutes_used / o.pack_minutes) * 100 : 0, o.minutes_used > o.pack_minutes)}
                      labels={l}
                    />
                  ))}
                </FieldGroup>
              </div>
            )}
          </PopoverContent>
        </Popover>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

/** Una barra con su nombre y lo consumido encima. */
function QuotaBar({ label, used, total, tone, labels }: { label: string; used: number; total: number; tone: QuotaTone; labels: QuotaLabels }) {
  const id = useId();
  return (
    <Field className="gap-2">
      <FieldLabel htmlFor={id} className="w-full justify-between gap-3">
        <span className="truncate">{label}</span>
        <span className="shrink-0 font-normal text-muted-foreground tabular-nums">
          {labels.usedValue(whole(used), whole(total), formatPercent(used, total))}
        </span>
      </FieldLabel>
      <Progress id={id} aria-label={label} value={total > 0 ? Math.min(100, (used / total) * 100) : 0} className={progressTone[tone]} />
    </Field>
  );
}

/** Con sitio de sobra, el color de siempre; ámbar a partir del 80 % y rojo al pasarse del plan. */
type QuotaTone = 'default' | 'warning' | 'destructive';
const quotaTone = (pct: number, over: boolean): QuotaTone => (over ? 'destructive' : pct >= 80 ? 'warning' : 'default');

const progressTone: Record<QuotaTone, string> = {
  default: '',
  warning: '*:data-[slot=progress-indicator]:bg-warning',
  destructive: '*:data-[slot=progress-indicator]:bg-destructive',
};

const ringStroke: Record<QuotaTone, string> = {
  default: 'stroke-primary',
  warning: 'stroke-warning',
  destructive: 'stroke-destructive',
};

/** Anillo de progreso, que empieza arriba. */
function ProgressRing({ pct, tone }: { pct: number; tone: QuotaTone }) {
  const r = 14;
  const length = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 32 32" className="size-8! -rotate-90" fill="none" strokeWidth={4} aria-hidden>
      <circle cx={16} cy={16} r={r} className="stroke-border" />
      <circle
        cx={16}
        cy={16}
        r={r}
        strokeLinecap="round"
        strokeDasharray={length}
        strokeDashoffset={length * (1 - pct / 100)}
        className={cn("transition-[stroke-dashoffset] duration-300", ringStroke[tone])}
      />
    </svg>
  );
}
