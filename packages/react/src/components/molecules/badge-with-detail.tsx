import * as React from "react";
import { cn } from "../../lib/utils";
import type { BadgeProps } from "../../lib/props";
import { Badge } from "../ui/badge";

/** Dónde va el detalle: debajo (`stack`, celda de tabla), al lado (`inline`, tarjetas y fichas) o sin él (`none`). */
export type BadgeDetail = "stack" | "inline" | "none";

export interface BadgeWithDetailProps extends Omit<BadgeProps, "title"> {
  detail?: React.ReactNode;
  layout?: BadgeDetail;
  /** Texto completo del detalle, si el visible lo resume. */
  title?: string;
}

/**
 * Una etiqueta que dice dónde está algo y, en gris, lo que hay que saber de ello. Con esto un motivo nuevo es un texto
 * nuevo, no otra etiqueta.
 */
export function BadgeWithDetail({ detail, layout = "stack", title, className, ...badge }: BadgeWithDetailProps) {
  return (
    <div className={cn("flex", layout === "inline" ? "flex-wrap items-center gap-2" : "flex-col items-start gap-1", className)}>
      <Badge {...badge} />
      {detail && layout !== "none" ? (
        <span
          title={title}
          className={cn(
            "max-w-xs min-w-0 text-xs wrap-anywhere whitespace-normal text-muted-foreground tabular-nums",
            // Una fecha se lee en una línea: sin esto, en una tabla con poco sitio la columna se queda en lo que mide la etiqueta.
            typeof detail === "string" && detail.length <= 28 && "whitespace-nowrap",
          )}
        >
          {detail}
        </span>
      ) : null}
    </div>
  );
}
