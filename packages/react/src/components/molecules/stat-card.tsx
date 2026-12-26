import { Children, type CSSProperties, type ReactNode } from "react";
import { defaultRenderLink, type RenderLink } from "../../lib/render-link";
import { cn } from "../../lib/utils";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Skeleton } from "../ui/skeleton";
import { InfoTip } from "./info-tip";

export interface StatCardLabels {
  /** Palabra gris tras una cifra estimada. */
  estimated: string;
  /** Nombre de la «i» para lectores de pantalla. */
  info: (label: string) => string;
}

export const DEFAULT_STAT_CARD_LABELS: StatCardLabels = {
  estimated: "estimado",
  info: (label) => `Qué es ${label}`,
};

export interface StatCardProps {
  label: string;
  /** Solo la cifra, ya con su unidad («4.124 €»). «—» sale en gris: no hay dato. */
  value: ReactNode;
  /** La cifra es una estimación. El motivo se escribe debajo, en `hint` o en `children`. */
  estimated?: boolean;
  /** Cifra mala en sí misma (vencido, por debajo del mínimo): en rojo. */
  negative?: boolean;
  /** Variación ya escrita y con signo («+40,8 %»). Verde si es buena noticia, roja si es mala, sin color si da igual. */
  delta?: { text: string; good?: boolean | null };
  /** Contexto en una frase, tras la variación: «este mes, objetivo 5 %». */
  hint?: ReactNode;
  /** Segunda línea u otra cosa pequeña: «49.488 € al año», una minigráfica. */
  children?: ReactNode;
  /** Qué significa la cifra o cómo se calcula (la «i»). */
  info?: ReactNode;
  icon?: ReactNode;
  /** Con `href` u `onClick`, toda la tarjeta se puede pulsar. */
  href?: string;
  onClick?: () => void;
  renderLink?: RenderLink;
  className?: string;
  labels?: Partial<StatCardLabels>;
}

/** La cifra del sistema: nombre, número grande y, debajo, lo que haga falta en palabras. */
export function StatCard({
  label,
  value,
  estimated,
  negative,
  delta,
  hint,
  children,
  info,
  icon,
  href,
  onClick,
  renderLink = defaultRenderLink,
  className,
  labels: labelsProp,
}: StatCardProps) {
  const labels = { ...DEFAULT_STAT_CARD_LABELS, ...labelsProp };
  // El enlace es el nombre, estirado sobre la tarjeta: así la «i» no queda dentro de otro botón.
  const cover =
    "text-left outline-none after:absolute after:inset-0 after:rounded-4xl focus-visible:after:ring-3 focus-visible:after:ring-ring/30 focus-visible:after:ring-inset";
  return (
    <Card size="sm" className={cn("relative", (href || onClick) && "transition-colors hover:bg-muted/50", className)}>
      <CardHeader>
        <CardDescription className="flex items-center gap-1">
          {href ? (
            renderLink({ href, className: cover, children: label, onClick })
          ) : onClick ? (
            <button type="button" className={cover} onClick={onClick}>
              {label}
            </button>
          ) : (
            label
          )}
          <InfoTip label={labels.info(label)} className="z-10">
            {info}
          </InfoTip>
        </CardDescription>
        <CardTitle
          className={cn(
            "flex flex-wrap items-baseline gap-x-2 text-2xl font-semibold tabular-nums",
            negative ? "text-destructive" : value === "—" && "text-muted-foreground",
          )}
        >
          {value}
          {estimated && <span className="text-sm font-normal text-muted-foreground">{labels.estimated}</span>}
        </CardTitle>
        {icon && <CardAction className="text-muted-foreground [&>svg]:size-4">{icon}</CardAction>}
      </CardHeader>
      {(delta || hint || children) && (
        <CardContent className="flex flex-col gap-0.5 text-xs text-muted-foreground tabular-nums">
          {(delta || hint) && (
            <p>
              {delta && (
                <span className={cn("font-medium", delta.good === true && "text-success", delta.good === false && "text-destructive")}>
                  {delta.text}
                </span>
              )}
              {delta && hint && " "}
              {hint}
            </p>
          )}
          {children && <div>{children}</div>}
        </CardContent>
      )}
    </Card>
  );
}

/** Columnas de una rejilla de cifras: hasta cinco van en una fila; con más, las que dejan menos huecos en la última. */
export const statColumns = (count: number): number => {
  if (count <= 5) return Math.max(count, 1);
  const gaps = (columns: number) => (columns - (count % columns)) % columns;
  return [5, 4, 3].reduce((best, columns) => (gaps(columns) < gaps(best) ? columns : best));
};

const tracks = (columns: number) => `repeat(${columns}, minmax(0, 1fr))`;

/** Cifras en fila. Reparte las columnas según cuántas sean y el sitio que haya. */
export function StatCardGrid({ children, className }: { children: ReactNode; className?: string }) {
  const columns = statColumns(Children.toArray(children).length);
  const middle = columns > 3 ? Math.ceil(columns / 2) : columns;
  return (
    <div className={cn("@container", className)}>
      <div
        data-slot="stat-card-grid"
        style={{ "--columns": tracks(columns), "--middle": tracks(middle) } as CSSProperties}
        className={cn("grid gap-4 @xl:grid-cols-(--middle) @4xl:grid-cols-(--columns)", columns > 1 && "grid-cols-2")}
      >
        {children}
      </div>
    </div>
  );
}

/** Las cifras mientras cargan. */
export function StatCardGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <StatCardGrid>
      {Array.from({ length: count }, (_, i) => (
        <Card key={i} size="sm">
          <CardHeader>
            <Skeleton className="h-5 w-24 max-w-full" />
            <Skeleton className="h-8 w-28 max-w-full" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-4 w-20 max-w-full" />
          </CardContent>
        </Card>
      ))}
    </StatCardGrid>
  );
}
