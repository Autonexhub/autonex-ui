import type { ComponentProps } from "react";
import { Prohibit, WarningCircle } from "@phosphor-icons/react";
import { cn } from "../../lib/utils";
import { PropSelect, type PropSelectProps } from "./prop-select";

/**
 * Prioridad al estilo Plane: icono en cuadrado de color (alerta / 1–3 barras / círculo tachado) y selector con
 * buscador. Valores: urgent, high, medium, low, null (sin prioridad). Etiquetas en español por defecto;
 * `labels` las sustituye (i18n).
 */
export type Priority = "urgent" | "high" | "medium" | "low";
export type PriorityKey = Priority | "none";

export const PRIORITY_ORDER: PriorityKey[] = ["urgent", "high", "medium", "low", "none"];

export const PRIORITY_META: Record<PriorityKey, { label: string; color: string; bars: number }> = {
  urgent: { label: "Urgente", color: "var(--destructive)", bars: 0 },
  high: { label: "Alta", color: "var(--chart-1)", bars: 3 },
  medium: { label: "Media", color: "var(--warning)", bars: 2 },
  low: { label: "Baja", color: "var(--brand)", bars: 1 },
  none: { label: "Sin prioridad", color: "var(--muted-foreground)", bars: 0 },
};

export const priorityKey = (p: Priority | null | undefined): PriorityKey => p ?? "none";

/** Para ordenar: urgente primero, sin prioridad al final. */
export const priorityRank = (p: Priority | null | undefined) => PRIORITY_ORDER.indexOf(priorityKey(p));

export type PriorityLabels = Partial<Record<PriorityKey, string>>;

const labelOf = (k: PriorityKey, labels?: PriorityLabels) => labels?.[k] ?? PRIORITY_META[k].label;

/** El dibujo de un nivel, sin texto: lo comparten la prioridad y la gravedad. */
export function LevelMark({ level, size, className, ...props }: { level: PriorityKey; size: number } & Omit<ComponentProps<"span">, "children" | "style">) {
  const { color, bars } = PRIORITY_META[level];
  const inner = Math.round(size * 0.62);

  return (
    <span
      className={cn("inline-flex shrink-0 items-center justify-center rounded-[5px] border", className)}
      style={{ borderColor: color, width: size, height: size }}
      {...props}
    >
      {/* El color va en cada trazo: así no lo pierde al resaltar la opción en un menú. */}
      {level === "urgent" && <WarningCircle size={inner} weight="bold" color={color} />}
      {level === "none" && <Prohibit size={inner} weight="bold" color={color} />}
      {bars > 0 && (
        <svg width={inner} height={inner} viewBox="0 0 12 12" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <rect key={i} x={1.5 + i * 3.5} y={9 - (i + 1) * 2.5} width={2} height={(i + 1) * 2.5} rx={0.6}
              fill={color} opacity={i < bars ? 1 : 0.25} />
          ))}
        </svg>
      )}
    </span>
  );
}

export function PriorityIcon({ priority, size = 20, className, labels }: {
  priority: Priority | PriorityKey | null;
  size?: number;
  className?: string;
  labels?: PriorityLabels;
}) {
  const key: PriorityKey = priority ?? "none";
  return <LevelMark level={key} size={size} className={className} role="img" aria-label={`Prioridad: ${labelOf(key, labels)}`} />;
}

/** Elegir la prioridad: `PropSelect` con el icono de cada una. Sin `trigger`, el botón es el propio icono. */
export function PrioritySelect({ value, onChange, trigger, align = "start", labels, emptyText }: {
  value: Priority | null;
  onChange: (p: Priority | null) => void;
  trigger?: PropSelectProps["trigger"];
  align?: "start" | "end";
  labels?: PriorityLabels;
  emptyText?: string;
}) {
  const current = priorityKey(value);
  return (
    <PropSelect<PriorityKey>
      value={{ id: current, label: labelOf(current, labels) }}
      options={PRIORITY_ORDER.map((k) => ({ id: k, label: labelOf(k, labels), icon: <PriorityIcon priority={k} labels={labels} /> }))}
      onChange={(k) => onChange(k === "none" ? null : k)}
      allowEmpty={false}
      emptyLabel={labelOf("none", labels)}
      ariaLabel={`Cambiar prioridad (${labelOf(current, labels)})`}
      noResultsLabel={emptyText}
      align={align}
      trigger={
        trigger ?? (
          <button
            type="button"
            className="rounded-lg p-0.5 transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
          >
            <PriorityIcon priority={current} size={18} labels={labels} />
          </button>
        )
      }
    />
  );
}
