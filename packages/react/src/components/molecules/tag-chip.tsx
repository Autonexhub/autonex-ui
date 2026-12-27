import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { X } from "@phosphor-icons/react";
import { Badge } from "../ui/badge";
import { cn } from "../../lib/utils";

export interface TagChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "color"> {
  /** Texto de la etiqueta. Sin `label` se pinta `emptyLabel` como contorno. */
  label?: ReactNode;
  /** Color del punto (cualquier color CSS: `#7c3aed`, `var(--chart-2)`…). Sin color, sin punto. */
  color?: string | null;
  /** Detrás del texto: p. ej. la varita de "puesta por la IA". */
  suffix?: ReactNode;
  /** Etiqueta vacía (p. ej. "Sin categoría"): Badge `outline` en gris. */
  emptyLabel?: ReactNode;
  /** Aspa para quitarla. Con `onRemove` el chip es un grupo, no un único botón. */
  onRemove?: () => void;
  /** aria-label del aspa. Por defecto, "Quitar". */
  removeLabel?: string;
}

/**
 * Etiqueta con punto de color (categoría, tipo, fase…): Badge `secondary` + punto + texto truncado, u `outline` si
 * está vacía. Con `onClick` (o dentro de un `asChild`, p. ej. el disparador de `PropSelect`) es un botón; con
 * `onRemove` lleva aspa, y entonces lo que se pulsa es solo el texto.
 */
export const TagChip = forwardRef<HTMLButtonElement, TagChipProps>(
  ({ label, color, suffix, emptyLabel, onRemove, removeLabel = "Quitar", className, onClick, disabled, type, ...rest }, ref) => {
    const empty = label == null || label === "";
    const variant = empty ? "outline" : "secondary";
    const content = empty ? (
      <span className="truncate">{emptyLabel}</span>
    ) : (
      <>
        {color && <span className="size-1.5 shrink-0 rounded-full" style={{ background: color }} aria-hidden />}
        <span className="truncate">{label}</span>
        {suffix}
      </>
    );

    // Interactiva: el propio Badge es el botón (o lo es el `asChild` de fuera, que le pasa onClick y ref).
    if (!onRemove && onClick) {
      return (
        <Badge asChild variant={variant} className={cn("max-w-full disabled:opacity-50", className)}>
          <button ref={ref} type={type ?? "button"} onClick={onClick} disabled={disabled} {...rest}>
            {content}
          </button>
        </Badge>
      );
    }

    return (
      <Badge variant={variant} className={cn("max-w-full", className)} title={rest.title}>
        {onClick ? (
          <button
            ref={ref}
            type={type ?? "button"}
            onClick={onClick}
            disabled={disabled}
            aria-label={rest["aria-label"]}
            className="inline-flex min-w-0 items-center gap-1 rounded-full outline-hidden hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {content}
          </button>
        ) : (
          content
        )}
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            disabled={disabled}
            className="-mr-1 shrink-0 rounded-full p-0.5 outline-hidden hover:bg-foreground/10 focus-visible:ring-3 focus-visible:ring-ring/50"
            aria-label={`${removeLabel} ${typeof label === "string" ? label : ""}`.trim()}
          >
            <X className="size-3" />
          </button>
        )}
      </Badge>
    );
  },
);
TagChip.displayName = "TagChip";
