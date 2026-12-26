import { Badge } from "../../ui/badge";
import { cn } from "../../../lib/utils";
import { BadgeWithDetail, type BadgeDetail } from "../badge-with-detail";

// ── Puertas ────────────────────────────────────────────────────────────────────────────────────────────────────

/** true = abierta, false = cerrada, null = sin medir (nunca «cerrada» por defecto). */
export type GateState = boolean | null;

export interface GateBadgeLabels {
  open?: string;
  closed?: string;
  unmeasured?: string;
}

export interface GateBadgeProps {
  state: GateState;
  /** El dato no identifica bien el caso (p. ej. recontacto cuando el teléfono no es el de quien llama). */
  lowConfidence?: boolean;
  /** Nombre de la puerta: pinta «label · estado». */
  label?: string;
  labels?: GateBadgeLabels;
  lowConfidenceLabel?: string;
  /** Dónde va el aviso de poca confianza. */
  detail?: BadgeDetail;
  className?: string;
}

export const DEFAULT_GATE_LABELS: Required<GateBadgeLabels> = { open: "Abierta", closed: "Cerrada", unmeasured: "Sin medir" };
export const DEFAULT_LOW_CONFIDENCE_LABEL = "Dato poco fiable";

/** Estado de una puerta RAP: abierta (verde), cerrada (roja) o sin medir (gris). */
export function GateBadge({
  state, lowConfidence, label, labels, lowConfidenceLabel = DEFAULT_LOW_CONFIDENCE_LABEL, detail = "stack", className,
}: GateBadgeProps) {
  const l = { ...DEFAULT_GATE_LABELS, ...labels };
  return (
    <BadgeWithDetail
      variant={state === true ? "success" : state === false ? "destructive" : "secondary"}
      detail={lowConfidence ? lowConfidenceLabel : null}
      layout={detail}
      data-slot="gate-badge"
      data-state={state === true ? "open" : state === false ? "closed" : "unmeasured"}
      className={className}
    >
      {label ? <span>{label} ·</span> : null}
      {state === true ? l.open : state === false ? l.closed : l.unmeasured}
    </BadgeWithDetail>
  );
}

// ── Veredicto RAP ──────────────────────────────────────────────────────────────────────────────────────────────

/** Veredicto que da la API. */
export type RapVerdict = "pass" | "fail" | "indeterminate" | "no_basis";

/** Veredicto que se enseña: lo que no se pudo evaluar es un solo estado, y el motivo va en texto. */
export type RapVerdictState = "pass" | "fail" | "unrated";

export interface RapVerdictLabels {
  states: Record<RapVerdictState, string>;
  /** Por qué no se pudo evaluar. */
  details: Record<Exclude<RapVerdict, "pass" | "fail">, string>;
}

export const DEFAULT_RAP_VERDICT_LABELS: RapVerdictLabels = {
  states: { pass: "Aprobada", fail: "No aprobada", unrated: "Sin evaluar" },
  details: { indeterminate: "Faltan datos por medir", no_basis: "Conversación demasiado corta" },
};

const VERDICT_VARIANT = { pass: "success", fail: "destructive", unrated: "secondary" } as const satisfies Record<RapVerdictState, string>;

/** Estado que se enseña de un veredicto. Sirve también para ordenar y filtrar por él. */
export const rapVerdictState = (verdict: RapVerdict | string | null): RapVerdictState =>
  verdict === "pass" || verdict === "fail" ? verdict : "unrated";

export interface RapVerdictBadgeProps {
  verdict: RapVerdict | string | null;
  /** Dónde va el motivo de una sin evaluar. */
  detail?: BadgeDetail;
  labels?: { [K in keyof RapVerdictLabels]?: Partial<RapVerdictLabels[K]> };
  className?: string;
}

/** Veredicto RAP: aprobada (todas las puertas abiertas), no aprobada (alguna cerrada) o sin evaluar, con el motivo. */
export function RapVerdictBadge({ verdict, detail = "stack", labels, className }: RapVerdictBadgeProps) {
  const state = rapVerdictState(verdict);
  const details: Partial<Record<string, string>> = { ...DEFAULT_RAP_VERDICT_LABELS.details, ...labels?.details };
  return (
    <BadgeWithDetail
      variant={VERDICT_VARIANT[state]}
      detail={state === "unrated" && verdict ? details[verdict] : null}
      layout={detail}
      data-slot="rap-verdict"
      data-verdict={verdict ?? undefined}
      className={className}
    >
      {{ ...DEFAULT_RAP_VERDICT_LABELS.states, ...labels?.states }[state]}
    </BadgeWithDetail>
  );
}

// ── Gravedad ───────────────────────────────────────────────────────────────────────────────────────────────────

export type Severity = "critical" | "high" | "medium" | "low";

export const DEFAULT_SEVERITY_LABELS: Record<Severity, string> = {
  critical: "Crítica",
  high: "Alta",
  medium: "Media",
  low: "Baja",
};

const SEVERITY_DOT: Record<Severity, string> = {
  critical: "bg-destructive",
  high: "bg-warning",
  medium: "bg-muted-foreground",
  low: "bg-muted-foreground/40",
};

export interface SeverityBadgeProps {
  severity: Severity | string | null;
  labels?: Partial<Record<Severity, string>>;
  className?: string;
}

/** Gravedad de un hallazgo: punto de color + texto. Solo la crítica y la alta llevan color. */
export function SeverityBadge({ severity, labels, className }: SeverityBadgeProps) {
  const known = severity && severity in DEFAULT_SEVERITY_LABELS ? (severity as Severity) : null;
  const text = known ? { ...DEFAULT_SEVERITY_LABELS, ...labels }[known] : severity || "—";
  return (
    <Badge variant="outline" data-slot="severity-badge" data-severity={known ?? undefined} className={className}>
      <span aria-hidden="true" className={cn("size-1.5 shrink-0 rounded-full", SEVERITY_DOT[known ?? "low"])} />
      {text}
    </Badge>
  );
}
